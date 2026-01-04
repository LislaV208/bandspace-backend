import { Expose } from 'class-transformer';

export class BandInvitationModel {
  @Expose()
  id: string;

  @Expose()
  token: string;

  @Expose()
  bandId: string;

  @Expose()
  expiresAt: Date;

  @Expose()
  usedCount: number;

  @Expose()
  daysRemaining: number;
}
