import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);

  onModuleInit() {
    if (admin.apps.length) {
      return;
    }

    // 1. Try GOOGLE_APPLICATION_CREDENTIALS env var (Standard)
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      this.logger.log(
        'Initializing Firebase using GOOGLE_APPLICATION_CREDENTIALS',
      );
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
      return;
    }

    // 2. Try local file (Dev convenience)
    const localKeyPath = path.resolve(
      process.cwd(),
      'firebase-service-account.json',
    );
    if (fs.existsSync(localKeyPath)) {
      this.logger.log(`Initializing Firebase using local key: ${localKeyPath}`);
      admin.initializeApp({
        credential: admin.credential.cert(localKeyPath),
      });
      return;
    }

    // 3. Fallback (e.g. Cloud Functions environment)
    this.logger.warn(
      'No credentials found. Initializing with default application credentials (this might fail locally without setup).',
    );
    admin.initializeApp();
  }

  getAuth() {
    return admin.auth();
  }
}
