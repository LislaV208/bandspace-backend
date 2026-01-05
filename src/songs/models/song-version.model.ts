import { Expose, Type } from 'class-transformer';
import { VersionType } from '@prisma/client';

export class SongVersionAuthorModel {
  @Expose()
  id: string;

  @Expose()
  displayName: string | null;

  @Expose()
  photoURL: string | null;
}

export class SongVersionModel {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  type: VersionType;

  @Expose()
  changelog: string | null;

  @Expose()
  fileUrl: string; // Signed URL

  @Expose()
  @Type(() => SongVersionAuthorModel)
  uploadedBy: SongVersionAuthorModel;

  @Expose()
  createdAt: Date;
}
