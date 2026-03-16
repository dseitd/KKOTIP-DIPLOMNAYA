import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { CartService } from './cart.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { IsString, IsInt, Min, IsOptional } from 'class-validator';

class AddToCartDto {
  @IsString()
  productId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsString()
  size?: string;

  @IsOptional()
  @IsString()
  color?: string;
}

@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  getCart(@CurrentUser('sub') userId: string) {
    return this.cart.getCart(userId);
  }

  @Post()
  addItem(@CurrentUser('sub') userId: string, @Body() dto: AddToCartDto) {
    return this.cart.addItem(userId, dto.productId, dto.quantity, dto.size, dto.color);
  }

  @Delete(':id')
  removeItem(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.cart.removeItem(userId, id);
  }

  @Delete()
  clearCart(@CurrentUser('sub') userId: string) {
    return this.cart.clearCart(userId);
  }
}
