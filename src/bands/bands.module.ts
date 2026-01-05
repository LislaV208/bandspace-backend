import { Module } from '@nestjs/common';
import { BandsService } from './bands.service';
import { BandsController } from './bands.controller';
import { InvitationsController } from './invitations.controller';
import { DatabaseModule } from '../database/database.module';
import { InvitationsService } from './invitations.service';

@Module({
  imports: [DatabaseModule],
  controllers: [BandsController, InvitationsController],
  providers: [BandsService, InvitationsService],
  exports: [BandsService, InvitationsService],
})
export class BandsModule {}
