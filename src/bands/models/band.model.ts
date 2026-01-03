import { Expose } from 'class-transformer';

export class BandModel {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  createdAt: Date;
}
