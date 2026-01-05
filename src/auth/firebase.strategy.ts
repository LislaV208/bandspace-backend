import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-http-bearer';
import { AuthService } from './auth.service';
import { FirebaseService } from './firebase.service';

@Injectable()
export class FirebaseStrategy extends PassportStrategy(Strategy, 'firebase') {
  private readonly logger = new Logger(FirebaseStrategy.name);

  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly authService: AuthService,
  ) {
    super();
  }

  async validate(token: string) {
    let decodedToken;
    try {
      // 1. Try verifying as ID Token (Mobile/Client SDK)
      decodedToken = await this.firebaseService.getAuth().verifyIdToken(token);
    } catch (idTokenError) {
      try {
        // 2. Fallback: Try verifying as Session Cookie (Web/Next.js Middleware)
        decodedToken = await this.firebaseService
          .getAuth()
          .verifySessionCookie(token, true /** checkRevoked */);
      } catch (sessionCookieError) {
        this.logger.error(
          `Token validation failed. ID Token: ${idTokenError.message}. Session Cookie: ${sessionCookieError.message}`,
        );
        throw new UnauthorizedException(
          'Nieprawidłowy token autoryzacji lub ciasteczko sesji',
        );
      }
    }

    try {
      const user = await this.authService.authenticateUser(decodedToken);

      if (!user) {
        throw new UnauthorizedException(
          'Nie udało się uwierzytelnić użytkownika',
        );
      }

      return user;
    } catch (error) {
      this.logger.error(`User authentication failed: ${error.message}`);
      throw new UnauthorizedException('Błąd uwierzytelniania użytkownika');
    }
  }
}
