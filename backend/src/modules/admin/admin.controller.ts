import { Controller, Get, Patch, Param, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { Roles } from '../../common/decorators/roles.decorator';

@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('stats')
  getDashboardStats() {
    return this.admin.getDashboardStats();
  }

  @Get('users')
  getUsers(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.admin.getUsers(page, limit);
  }

  @Patch('users/:id/toggle')
  toggleUserActive(@Param('id') id: string) {
    return this.admin.toggleUserActive(id);
  }

  @Patch('brands/:id/verify')
  verifyBrand(@Param('id') id: string) {
    return this.admin.verifyBrand(id);
  }

  @Get('audit')
  getAuditLogs(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.admin.getAuditLogs(page, limit);
  }
}
