import { Expose, Type } from 'class-transformer';
import { MemberModel } from './member.model';

export class BandModel {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  createdAt: Date;

  @Expose()
  @Type(() => MemberModel)
  members: MemberModel[];
}
