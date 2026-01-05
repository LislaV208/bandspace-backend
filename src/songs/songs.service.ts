import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';
import { StorageService } from '../storage/storage.service';
import { CreateSongVersionDto } from './dto/create-song-version.dto';
import { CreateSongDto } from './dto/create-song.dto';
import { UpdateSongDto } from './dto/update-song.dto';
import { SongVersionModel } from './models/song-version.model';
import { SongModel } from './models/song.model';

// Typ pomocniczy definiujący strukturę, której spodziewamy się z bazy danych przy pobieraniu
type SongWithVersions = Prisma.SongGetPayload<{
  include: {
    versions: {
      include: { user: true };
    };
  };
}>;

@Injectable()
export class SongsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly storage: StorageService,
  ) {}

  private async verifyMembership(userId: string, bandId: string) {
    const member = await this.db.client.member.findUnique({
      where: {
        userId_bandId: { userId, bandId },
      },
    });
    if (!member) {
      throw new ForbiddenException('Nie jesteś członkiem tego zespołu');
    }
  }

  // Helper: Mapowanie wyniku BD -> SongModel
  private async mapSongToModel(
    rawSong: SongWithVersions | Prisma.SongGetPayload<object>,
  ): Promise<SongModel> {
    // Rzutujemy na typ rozszerzony, aby bezpiecznie dostać się do wersji (jeśli istnieją)
    const song = rawSong as SongWithVersions;
    const latestVersion = song.versions?.[0] || null;
    let latestVersionModel: SongVersionModel | null = null;

    if (latestVersion) {
      const signedUrl = await this.storage.getSignedDownloadUrl(
        latestVersion.fileUrl,
      );

      latestVersionModel = plainToInstance(
        SongVersionModel,
        {
          ...latestVersion,
          fileUrl: signedUrl,
          uploadedBy: latestVersion.user, // Prisma zwraca 'user', model oczekuje 'uploadedBy'
        },
        { excludeExtraneousValues: true },
      );
    }

    return plainToInstance(
      SongModel,
      {
        ...song,
        latestVersion: latestVersionModel,
      },
      { excludeExtraneousValues: true },
    );
  }

  async create(
    userId: string,
    bandId: string,
    createSongDto: CreateSongDto,
  ): Promise<SongModel> {
    await this.verifyMembership(userId, bandId);

    const song = await this.db.client.song.create({
      data: {
        ...createSongDto,
        bandId,
      },
    });

    return this.mapSongToModel(song);
  }

  async findAll(userId: string, bandId: string): Promise<SongModel[]> {
    await this.verifyMembership(userId, bandId);

    const songs = await this.db.client.song.findMany({
      where: {
        bandId,
      },
      include: {
        versions: {
          orderBy: { createdAt: 'desc' },
          take: 1, // Pobieramy tylko najnowszą wersję
          include: { user: true },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return Promise.all(songs.map((song) => this.mapSongToModel(song)));
  }

  async findOne(
    userId: string,
    bandId: string,
    id: string,
  ): Promise<SongModel> {
    await this.verifyMembership(userId, bandId);

    const song = await this.db.client.song.findFirst({
      where: { id, bandId },
      include: {
        versions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { user: true },
        },
      },
    });

    if (!song) {
      throw new NotFoundException('Utwór nie został znaleziony');
    }

    return this.mapSongToModel(song);
  }

  async update(
    userId: string,
    bandId: string,
    id: string,
    updateSongDto: UpdateSongDto,
  ): Promise<SongModel> {
    await this.verifyMembership(userId, bandId);

    const existingSong = await this.db.client.song.findFirst({
      where: { id, bandId },
    });

    if (!existingSong) {
      throw new NotFoundException('Utwór nie został znaleziony w tym zespole');
    }

    const updatedSong = await this.db.client.song.update({
      where: { id },
      data: updateSongDto,
      include: {
        versions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { user: true },
        },
      },
    });

    return this.mapSongToModel(updatedSong);
  }

  async remove(userId: string, bandId: string, id: string): Promise<void> {
    await this.verifyMembership(userId, bandId);

    const existingSong = await this.db.client.song.findFirst({
      where: { id, bandId },
    });

    if (!existingSong) {
      throw new NotFoundException('Utwór nie został znaleziony w tym zespole');
    }

    await this.db.client.song.delete({
      where: { id },
    });
  }

  // --- VERSION MANAGEMENT ---

  // Krok 1: Generowanie linku do uploadu
  async getUploadUrl(
    userId: string,
    bandId: string,
    fileName: string,
    contentType: string,
  ) {
    await this.verifyMembership(userId, bandId);

    // Klucz: bands/{bandId}/songs/{uuid}-{filename}
    const key = `bands/${bandId}/songs/${uuidv4()}-${fileName}`;
    const uploadUrl = await this.storage.getSignedUploadUrl(key, contentType);

    return { uploadUrl, storageKey: key };
  }

  // Krok 2: Zapisanie wersji (metadata)
  async addVersion(
    userId: string,
    bandId: string,
    songId: string,
    dto: CreateSongVersionDto,
  ): Promise<SongVersionModel> {
    await this.verifyMembership(userId, bandId);

    const song = await this.db.client.song.findFirst({
      where: { id: songId, bandId },
    });
    if (!song) throw new NotFoundException('Utwór nie istnieje');

    const version = await this.db.client.songVersion.create({
      data: {
        name: dto.name,
        fileUrl: dto.storageKey,
        type: dto.type,
        changelog: dto.changelog,
        songId,
        uploadedBy: userId,
      },
      include: {
        user: true,
      },
    });

    // Aktualizujemy datę modyfikacji utworu
    await this.db.client.song.update({
      where: { id: songId },
      data: { updatedAt: new Date() },
    });

    const signedUrl = await this.storage.getSignedDownloadUrl(version.fileUrl);

    return plainToInstance(
      SongVersionModel,
      {
        ...version,
        fileUrl: signedUrl,
        uploadedBy: version.user,
      },
      { excludeExtraneousValues: true },
    );
  }

  // Pobieranie pełnej historii wersji
  async findAllVersions(
    userId: string,
    bandId: string,
    songId: string,
  ): Promise<SongVersionModel[]> {
    await this.verifyMembership(userId, bandId);

    const versions = await this.db.client.songVersion.findMany({
      where: {
        songId,
        song: { bandId },
      },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return Promise.all(
      versions.map(async (v) => {
        const signedUrl = await this.storage.getSignedDownloadUrl(v.fileUrl);
        return plainToInstance(
          SongVersionModel,
          {
            ...v,
            fileUrl: signedUrl,
            uploadedBy: v.user,
          },
          { excludeExtraneousValues: true },
        );
      }),
    );
  }
}
