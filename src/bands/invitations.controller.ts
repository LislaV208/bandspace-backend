import {
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InvitationsService } from './invitations.service';
import { CurrentUser } from '../auth/current-user.decorator';
import { UserModel } from '../users/models/user.model';

@Controller('invitations')
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Get(':token')
  async getInvitation(@Param('token') token: string) {
    const invitation = await this.invitationsService.getInvitation(token);
    return {
      token: invitation.token,
      bandId: invitation.bandId,
      bandName: invitation.band.name,
      expiresAt: invitation.expiresAt,
    };
  }

  @Post(':token/accept')
  @UseGuards(AuthGuard('firebase'))
  async acceptInvitation(
    @CurrentUser() user: UserModel,
    @Param('token') token: string,
  ) {
    return this.invitationsService.acceptInvitation(user.id, token);
  }
}
