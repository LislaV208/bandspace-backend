import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { VersionType } from '@prisma/client';

export class CreateSongVersionDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  storageKey: string; // Klucz pliku w R2 (otrzymany wcześniej z endpointu upload-url)

  @IsEnum(VersionType)
  @IsOptional()
  type?: VersionType;

  @IsString()
  @IsOptional()
  changelog?: string;
}
