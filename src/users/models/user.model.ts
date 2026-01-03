import { Expose, Type } from 'class-transformer';
import { MemberModel } from '../../bands/models/member.model';

export class UserModel {
  @Expose()
  id: string;

  @Expose()
  email: string;

  @Expose()
  displayName: string | null;

  @Expose()
  photoURL: string | null;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  @Type(() => MemberModel)
  memberships: MemberModel[];
}
