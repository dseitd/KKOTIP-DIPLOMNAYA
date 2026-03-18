import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlist: WishlistService) {}

  @Get()
  findByUser(@CurrentUser('sub') userId: string) {
    return this.wishlist.findByUser(userId);
  }

  @Get('ids')
  getIds(@CurrentUser('sub') userId: string) {
    return this.wishlist.getIds(userId);
  }

  @Post(':productId')
  toggle(
    @CurrentUser('sub') userId: string,
    @Param('productId') productId: string,
  ) {
    return this.wishlist.toggle(userId, productId);
  }

  @Delete(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser('sub') userId: string,
    @Param('productId') productId: string,
  ) {
    return this.wishlist.remove(userId, productId);
  }
}
