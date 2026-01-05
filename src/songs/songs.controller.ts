import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import { UserModel } from '../users/models/user.model';
import { CreateSongDto } from './dto/create-song.dto';
import { UpdateSongDto } from './dto/update-song.dto';
import { SongModel } from './models/song.model';
import { SongsService } from './songs.service';

@Controller('bands/:bandId/songs')
@UseGuards(AuthGuard('firebase'))
export class SongsController {
  constructor(private readonly songsService: SongsService) {}

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
    @Body() createSongDto: CreateSongDto,
  ): Promise<SongModel> {
    return this.songsService.create(user.id, bandId, createSongDto);
  }

  @Get()
  findAll(@CurrentUser() user: UserModel, @Param('bandId') bandId: string): Promise<SongModel[]> {
    return this.songsService.findAll(user.id, bandId);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
    @Param('id') id: string,
  ): Promise<SongModel> {
    return this.songsService.findOne(user.id, bandId, id);
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  update(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
    @Param('id') id: string,
    @Body() updateSongDto: UpdateSongDto,
  ): Promise<SongModel> {
    return this.songsService.update(user.id, bandId, id, updateSongDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
    @Param('id') id: string,
  ): Promise<void> {
    return this.songsService.remove(user.id, bandId, id);
  }
}
