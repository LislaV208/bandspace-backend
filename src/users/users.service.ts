import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { DecodedIdToken } from 'firebase-admin/auth';
import { DatabaseService } from '../database/database.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserModel } from './models/user.model';

// Definicja standardowego zakresu danych użytkownika
const USER_INCLUDE = {
  memberships: {
    include: {
      band: true,
    },
  },
} satisfies Prisma.UserInclude;

// Typ pomocniczy dla Prisma Payload
type UserWithMemberships = Prisma.UserGetPayload<{
  include: typeof USER_INCLUDE;
}>;

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async findOne(id: string): Promise<UserModel | null> {
    const user = await this.db.client.user.findUnique({
      where: { id },
      include: USER_INCLUDE,
    });

    if (!user) return null;
    return this.mapToModel(user);
  }

  /**
   * Synchronizes Firebase user with local database.
   */
  async createOrUpdate(decodedToken: DecodedIdToken): Promise<UserModel> {
    const { uid, email, name, picture } = decodedToken;

    const user = await this.db.client.user.upsert({
      where: { id: uid },
      update: {
        email: email!,
      },
      create: {
        id: uid,
        email: email!,
        displayName: name,
        photoURL: picture,
      },
      include: USER_INCLUDE,
    });

    return this.mapToModel(user);
  }

  async updateProfile(id: string, dto: UpdateUserDto): Promise<UserModel> {
    const user = await this.db.client.user.update({
      where: { id },
      data: {
        ...dto,
      },
      include: USER_INCLUDE,
    });

    return this.mapToModel(user);
  }

  private mapToModel(user: UserWithMemberships): UserModel {
    return plainToInstance(UserModel, user, { excludeExtraneousValues: true });
  }
}
