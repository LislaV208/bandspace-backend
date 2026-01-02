import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { DecodedIdToken } from 'firebase-admin/auth';
import { DatabaseService } from '../database/database.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async findOne(id: string): Promise<User | null> {
    return this.db.client.user.findUnique({
      where: { id },
    });
  }

  /**
   * Synchronizes Firebase user with local database.
   * On first login: Creates user with all Firebase data.
   * On subsequent logins: Updates only the email to ensure account consistency.
   */
  async createOrUpdate(decodedToken: DecodedIdToken): Promise<User> {
    const { uid, email, display_name, picture } = decodedToken;

    return this.db.client.user.upsert({
      where: { id: uid },
      update: {
        email: email!,
        // Note: We do NOT update displayName/photoURL here.
        // We respect user's manual changes made in BandSpace profile settings.
      },
      create: {
        id: uid,
        email: email!,
        displayName: display_name,
        photoURL: picture,
      },
    });
  }

  async updateProfile(id: string, dto: UpdateUserDto): Promise<User> {
    return this.db.client.user.update({
      where: { id },
      data: {
        ...dto,
      },
    });
  }
}
