import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { FirebaseService } from './firebase.service';
import { FirebaseStrategy } from './firebase.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'firebase' }),
    UsersModule,
  ],
  providers: [FirebaseService, FirebaseStrategy, AuthService],
  exports: [AuthService, FirebaseService],
})
export class AuthModule {}
