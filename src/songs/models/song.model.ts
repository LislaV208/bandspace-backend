import { Expose, Type } from 'class-transformer';
import { SongStatus } from '@prisma/client';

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
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
