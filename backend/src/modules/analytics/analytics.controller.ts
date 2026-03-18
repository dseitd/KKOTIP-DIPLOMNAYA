import { Controller, Get, Param, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller()
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  // ── Admin Analytics ──

  @Roles('ADMIN')
  @Get('admin/analytics/overview')
  getAdminOverview(@Query('period') period?: string) {
    return this.analytics.getAdminOverview(period ?? '30d');
  }

  // ── Brand Analytics ──

  @Roles('BRAND_OWNER')
  @Get('brands/:brandId/analytics/overview')
  getBrandOverview(
    @Param('brandId') brandId: string,
    @Query('period') period?: string,
  ) {
    return this.analytics.getBrandOverview(brandId, period ?? '30d');
  }

  @Roles('BRAND_OWNER')
  @Get('brands/:brandId/analytics/sales')
  getBrandSales(
    @Param('brandId') brandId: string,
    @Query('period') period?: string,
  ) {
    return this.analytics.getBrandSales(brandId, period ?? '30d');
  }

  @Roles('BRAND_OWNER')
  @Get('brands/:brandId/analytics/products')
  getBrandProductPerformance(
    @Param('brandId') brandId: string,
    @Query('period') period?: string,
  ) {
    return this.analytics.getBrandProductPerformance(brandId, period ?? '30d');
  }

  @Roles('BRAND_OWNER')
  @Get('brands/:brandId/analytics/customers')
  getBrandCustomerInsights(
    @Param('brandId') brandId: string,
    @Query('period') period?: string,
  ) {
    return this.analytics.getBrandCustomerInsights(brandId, period ?? '30d');
  }
}
