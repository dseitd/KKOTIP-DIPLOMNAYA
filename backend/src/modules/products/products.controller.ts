import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
} from './dto/products.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Public()
  @Get()
  findAll(@Query() query: ProductQueryDto) {
    return this.products.findAll(query);
  }

  @Public()
  @Get('featured')
  getFeatured() {
    return this.products.getFeatured();
  }

  @Public()
  @Get(':brandSlug/:slug')
  findBySlug(
    @Param('brandSlug') brandSlug: string,
    @Param('slug') slug: string,
  ) {
    return this.products.findBySlug(brandSlug, slug);
  }

  @Roles('BRAND_OWNER')
  @Post()
  create(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateProductDto,
  ) {
    return this.products.create(userId, dto);
  }

  @Roles('BRAND_OWNER')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.products.update(id, userId, dto);
  }

  @Roles('BRAND_OWNER')
  @Delete(':id')
  delete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.products.delete(id, userId);
  }
}
