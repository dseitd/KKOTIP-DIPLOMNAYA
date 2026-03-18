import { Controller, Get, Patch, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  getProfile(@CurrentUser('sub') userId: string) {
    return this.users.findById(userId);
  }

  @Patch('me')
  updateProfile(
    @CurrentUser('sub') userId: string,
    @Body() data: { name?: string; avatar?: string },
  ) {
    return this.users.updateProfile(userId, data);
  }

  @Patch('me/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(
    @CurrentUser('sub') userId: string,
    @Body() dto: { currentPassword: string; newPassword: string },
  ) {
    return this.users.changePassword(userId, dto.currentPassword, dto.newPassword);
  }
}
