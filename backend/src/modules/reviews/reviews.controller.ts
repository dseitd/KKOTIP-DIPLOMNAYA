import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

class CreateReviewDto {
  rating!: number;
  comment?: string;
}

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get('products/:productId/reviews')
  getProductReviews(
    @Param('productId') productId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.reviews.getProductReviews(
      productId,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Get('products/:productId/reviews/can-review')
  canReview(
    @CurrentUser('sub') userId: string,
    @Param('productId') productId: string,
  ) {
    return this.reviews.canReview(userId, productId);
  }

  @Post('products/:productId/reviews')
  createReview(
    @CurrentUser('sub') userId: string,
    @Param('productId') productId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviews.createReview(userId, productId, dto.rating, dto.comment);
  }

  @Delete('reviews/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteReview(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.reviews.deleteReview(id, userId);
  }
}
