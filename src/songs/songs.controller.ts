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
import { GetUploadUrlDto } from './dto/get-upload-url.dto';
import { CreateSongVersionDto } from './dto/create-song-version.dto';
import { SongModel } from './models/song.model';
import { SongVersionModel } from './models/song-version.model';
import { SongsService } from './songs.service';

@Controller('bands/:bandId/songs')
@UseGuards(AuthGuard('firebase'))
export class SongsController {
  constructor(private readonly songsService: SongsService) {}

  @Post('upload-url')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  getUploadUrl(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
    @Body() dto: GetUploadUrlDto,
  ) {
    return this.songsService.getUploadUrl(
      user.id,
      bandId,
      dto.fileName,
      dto.contentType,
    );
  }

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
  findAll(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
  ): Promise<SongModel[]> {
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

  @Post(':id/versions')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  addVersion(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
    @Param('id') songId: string,
    @Body() dto: CreateSongVersionDto,
  ): Promise<SongVersionModel> {
    return this.songsService.addVersion(user.id, bandId, songId, dto);
  }

  @Get(':id/versions')
  getVersions(
    @CurrentUser() user: UserModel,
    @Param('bandId') bandId: string,
    @Param('id') songId: string,
  ): Promise<SongVersionModel[]> {
    return this.songsService.findAllVersions(user.id, bandId, songId);
  }
}
