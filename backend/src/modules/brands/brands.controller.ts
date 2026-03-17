import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { BrandsService } from './brands.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BrandQueryDto, CreateBrandDto, UpdateBrandDto } from './dto/brands.dto';

@Controller('brands')
export class BrandsController {
  constructor(private readonly brands: BrandsService) {}

  @Public()
  @Get()
  findAll(@Query() query: BrandQueryDto) {
    return this.brands.findAll(query);
  }

  @Roles('BRAND_OWNER')
  @Get('my/brand')
  getMyBrand(@CurrentUser('sub') userId: string) {
    return this.brands.findByOwnerId(userId);
  }

  @Public()
  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.brands.findBySlug(slug);
  }

  @Post()
  create(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateBrandDto,
  ) {
    return this.brands.create(userId, dto);
  }

  @Roles('BRAND_OWNER')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateBrandDto,
  ) {
    return this.brands.update(id, userId, dto);
  }
}
