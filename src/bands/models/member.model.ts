import { Expose, Type } from 'class-transformer';
import { Role } from '@prisma/client';
import { BandModel } from './band.model';
import { UserModel } from '../../users/models/user.model';

export class MemberModel {
  @Expose()
  id: string;

  @Expose()
  role: Role;

  @Expose()
  @Type(() => BandModel)
  band: BandModel;

  @Expose()
  @Type(() => UserModel)
  user: UserModel;
}
