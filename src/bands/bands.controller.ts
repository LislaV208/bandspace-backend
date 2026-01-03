import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BandsService } from './bands.service';
import { CreateBandDto } from './dto/create-band.dto';
import { BandModel } from './models/band.model';
import { CurrentUser } from '../auth/current-user.decorator';
import { UserModel } from '../users/models/user.model';

@Controller('bands')
@UseGuards(AuthGuard('firebase'))
export class BandsController {
  constructor(private readonly bandsService: BandsService) {}

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(@CurrentUser() user: UserModel, @Body() createBandDto: CreateBandDto): Promise<BandModel> {
    return this.bandsService.create(user.id, createBandDto);
  }

  @Get()
  findAll(@CurrentUser() user: UserModel): Promise<BandModel[]> {
    return this.bandsService.findAllForUser(user.id);
  }
}