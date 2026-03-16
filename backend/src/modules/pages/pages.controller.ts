import { Controller, Get, Put, Post, Body, Param, UsePipes, ValidationPipe } from '@nestjs/common';
import { PagesService } from './pages.service';
import { CreateSitePageDto } from './dto/pages.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('pages')
export class PagesController {
  constructor(private readonly pages: PagesService) {}

  @Public()
  @Get('home')
  getHomePage() {
    return this.pages.getHomePage();
  }

  @Public()
  @Get('site/:slug')
  getSitePage(@Param('slug') slug: string) {
    return this.pages.getSitePage(slug);
  }

  @Public()
  @Get('brand/:slug')
  getBrandPage(@Param('slug') slug: string) {
    return this.pages.getBrandPage(slug);
  }

  @Roles('BRAND_OWNER')
  @Put('brand/:brandId')
  @UsePipes(new ValidationPipe({ whitelist: false, transform: true }))
  updateBrandPage(
    @Param('brandId') brandId: string,
    @CurrentUser('sub') userId: string,
    @Body() body: { sections: unknown[]; theme?: Record<string, unknown>; isPublished?: boolean },
  ) {
    return this.pages.updateBrandPage(brandId, userId, {
      sections: body.sections as any[],
      theme: body.theme,
      isPublished: body.isPublished,
    });
  }

  @Roles('ADMIN')
  @Post('site')
  @UsePipes(new ValidationPipe({ whitelist: false, transform: true }))
  createSitePage(@Body() dto: CreateSitePageDto) {
    return this.pages.createSitePage(dto);
  }

  @Roles('ADMIN')
  @Put('site/:slug')
  @UsePipes(new ValidationPipe({ whitelist: false, transform: true }))
  updateSitePage(
    @Param('slug') slug: string,
    @Body() body: { sections: unknown[]; theme?: Record<string, unknown>; isPublished?: boolean },
  ) {
    return this.pages.updateSitePage(slug, {
      sections: body.sections as any[],
      theme: body.theme,
      isPublished: body.isPublished,
    });
  }
}
