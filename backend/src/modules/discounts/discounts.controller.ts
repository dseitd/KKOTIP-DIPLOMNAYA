import { Controller, Get, Post, Patch, Delete, Param, Body } from '@nestjs/common';
import { DiscountsService } from './discounts.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@Controller()
export class DiscountsController {
  constructor(private readonly discounts: DiscountsService) {}

  @Public()
  @Post('discounts/validate')
  validateDiscount(@Body() dto: { code: string; brandId: string; total: number }) {
    return this.discounts.validateOnly(dto.code, dto.brandId, dto.total);
  }

  @Roles('BRAND_OWNER')
  @Post('brands/:brandId/discounts')
  create(
    @Param('brandId') brandId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: { code: string; type?: 'PERCENTAGE' | 'FIXED'; value: number; minOrderAmount?: number; maxUses?: number; expiresAt?: string },
  ) {
    return this.discounts.create(brandId, userId, dto);
  }

  @Roles('BRAND_OWNER')
  @Get('brands/:brandId/discounts')
  findByBrand(@Param('brandId') brandId: string) {
    return this.discounts.findByBrand(brandId);
  }

  @Roles('BRAND_OWNER')
  @Patch('brands/:brandId/discounts/:id')
  update(
    @Param('id') id: string,
    @Param('brandId') brandId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: { code?: string; type?: 'PERCENTAGE' | 'FIXED'; value?: number; minOrderAmount?: number; maxUses?: number; isActive?: boolean; expiresAt?: string },
  ) {
    return this.discounts.update(id, brandId, userId, dto);
  }

  @Roles('BRAND_OWNER')
  @Delete('brands/:brandId/discounts/:id')
  delete(
    @Param('id') id: string,
    @Param('brandId') brandId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.discounts.delete(id, brandId, userId);
  }
}
