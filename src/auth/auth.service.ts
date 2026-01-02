import { Injectable } from '@nestjs/common';
import { DecodedIdToken } from 'firebase-admin/auth';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService) {}

  async authenticateUser(decodedToken: DecodedIdToken) {
    const { uid, email, display_name, picture } = decodedToken;

    // Upsert user in our database
    return await this.db.client.user.upsert({
      where: { id: uid },
      update: {
        email: email!,
        displayName: display_name,
        photoURL: picture,
      },
      create: {
        id: uid,
        email: email!,
        displayName: display_name,
        photoURL: picture,
      },
    });
  }
}
