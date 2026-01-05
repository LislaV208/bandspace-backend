import {
  Body,
  Controller,
  Get,
  Patch,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { UserModel } from './models/user.model';

@Controller('users')
@UseGuards(AuthGuard('firebase'))
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getProfile(@CurrentUser() user: UserModel): UserModel {
    return user;
  }

  @Patch('me')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateProfile(
    @CurrentUser() user: UserModel,
    @Body() dto: UpdateUserDto,
  ): Promise<UserModel> {
    return this.usersService.updateProfile(user.id, dto);
  }
}
