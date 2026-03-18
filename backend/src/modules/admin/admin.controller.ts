import { Controller, Get, Patch, Param, Query, Body, Delete } from '@nestjs/common';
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
  getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('email') email?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.admin.getUsers(pageNum, limitNum, email);
  }

  @Patch('users/:id/toggle')
  toggleUserActive(@Param('id') id: string) {
    return this.admin.toggleUserActive(id);
  }

  @Patch('users/:id/role')
  setUserRole(
    @Param('id') id: string,
    @Body('role') role: 'CUSTOMER' | 'BRAND_OWNER' | 'ADMIN',
  ) {
    return this.admin.setUserRole(id, role);
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.admin.deleteUser(id);
  }

  @Patch('brands/:id/verify')
  verifyBrand(@Param('id') id: string) {
    return this.admin.verifyBrand(id);
  }

  @Get('brands')
  getBrands() {
    return this.admin.getBrands();
  }

  @Patch('brands/:id/toggle-active')
  toggleBrandActive(@Param('id') id: string) {
    return this.admin.toggleBrandActive(id);
  }

  @Get('brands/:id/products')
  getBrandProducts(@Param('id') id: string) {
    return this.admin.getBrandProducts(id);
  }

  @Patch('products/:id/toggle-active')
  toggleProductActive(@Param('id') id: string) {
    return this.admin.toggleProductActive(id);
  }

  @Delete('products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.admin.deleteProduct(id);
  }

  @Delete('brands/:id')
  deleteBrand(@Param('id') id: string) {
    return this.admin.deleteBrand(id);
  }

  @Get('audit')
  getAuditLogs(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.admin.getAuditLogs(page, limit);
  }

  // ── Reviews Moderation ──

  @Get('reviews')
  getReviews(
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.admin.getReviews(
      status,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Patch('reviews/:id/approve')
  approveReview(@Param('id') id: string) {
    return this.admin.approveReview(id);
  }

  @Patch('reviews/:id/reject')
  rejectReview(@Param('id') id: string) {
    return this.admin.rejectReview(id);
  }

  @Patch('reviews/bulk')
  bulkReviewAction(@Body() body: { ids: string[]; action: 'approve' | 'reject' }) {
    return this.admin.bulkReviewAction(body.ids, body.action);
  }
}
