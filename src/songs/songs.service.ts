import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DatabaseService } from '../database/database.service';
import { CreateSongDto } from './dto/create-song.dto';
import { UpdateSongDto } from './dto/update-song.dto';
import { SongModel } from './models/song.model';

@Injectable()
export class SongsService {
  constructor(private readonly db: DatabaseService) {}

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

  async create(userId: string, bandId: string, createSongDto: CreateSongDto): Promise<SongModel> {
    await this.verifyMembership(userId, bandId);

    const song = await this.db.client.song.create({
      data: {
        ...createSongDto,
        bandId,
      },
    });

    return plainToInstance(SongModel, song, { excludeExtraneousValues: true });
  }

  async findAll(userId: string, bandId: string): Promise<SongModel[]> {
    await this.verifyMembership(userId, bandId);

    const songs = await this.db.client.song.findMany({
      where: {
        bandId,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return plainToInstance(SongModel, songs, { excludeExtraneousValues: true });
  }

  async findOne(userId: string, bandId: string, id: string): Promise<SongModel> {
    await this.verifyMembership(userId, bandId);

    const song = await this.db.client.song.findFirst({
      where: {
        id,
        bandId,
      },
      include: {
        versions: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!song) {
      throw new NotFoundException('Utwór nie został znaleziony');
    }

    return plainToInstance(SongModel, song, { excludeExtraneousValues: true });
  }

  async update(
    userId: string,
    bandId: string,
    id: string,
    updateSongDto: UpdateSongDto,
  ): Promise<SongModel> {
    await this.verifyMembership(userId, bandId);

    // Sprawdzenie czy utwór istnieje w tym zespole
    const existingSong = await this.db.client.song.findFirst({
      where: { id, bandId },
    });

    if (!existingSong) {
      throw new NotFoundException('Utwór nie został znaleziony w tym zespole');
    }

    const updatedSong = await this.db.client.song.update({
      where: { id },
      data: updateSongDto,
    });

    return plainToInstance(SongModel, updatedSong, { excludeExtraneousValues: true });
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
}
