import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { SongStatus } from '@prisma/client';

export class CreateSongDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsEnum(SongStatus)
  @IsOptional()
  status?: SongStatus;

  @IsInt()
  @Min(1)
  @IsOptional()
  bpm?: number;

  @IsString()
  @IsOptional()
  key?: string;

  @IsString()
  @IsOptional()
  lyrics?: string;
}
