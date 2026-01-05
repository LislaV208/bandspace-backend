import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BandsService } from './bands.service';
import { InvitationsService } from './invitations.service';
import { CreateBandDto } from './dto/create-band.dto';
import { BandModel } from './models/band.model';
import { CurrentUser } from '../auth/current-user.decorator';
import { UserModel } from '../users/models/user.model';

@Controller('bands')
@UseGuards(AuthGuard('firebase'))
export class BandsController {
  constructor(
    private readonly bandsService: BandsService,
    private readonly invitationsService: InvitationsService,
  ) {}

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(
    @CurrentUser() user: UserModel,
    @Body() createBandDto: CreateBandDto,
  ): Promise<BandModel> {
    return this.bandsService.create(user.id, createBandDto);
  }

  @Get()
  findAll(@CurrentUser() user: UserModel): Promise<BandModel[]> {
    return this.bandsService.findAllForUser(user.id);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: UserModel,
    @Param('id') id: string,
  ): Promise<BandModel> {
    return this.bandsService.findOne(user.id, id);
  }

  @Post(':id/invitations')
  createInvitation(
    @CurrentUser() user: UserModel,
    @Param('id') bandId: string,
  ) {
    return this.invitationsService.createInvitation(user.id, bandId);
  }
}
