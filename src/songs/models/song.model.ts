import { Expose, Type } from 'class-transformer';
import { SongStatus } from '@prisma/client';
import { SongVersionModel } from './song-version.model';

export class SongModel {
  @Expose()
  id: string;

  @Expose()
  title: string;

  @Expose()
  status: SongStatus;

  @Expose()
  bpm: number | null;

  @Expose()
  key: string | null;

  @Expose()
  lyrics: string | null;

  @Expose()
  bandId: string;

  @Expose()
  @Type(() => SongVersionModel)
  latestVersion: SongVersionModel | null;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
