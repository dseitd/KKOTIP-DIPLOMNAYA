import { Controller, Post, Body, Req } from '@nestjs/common';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreatePaymentSessionDto } from './dto/payments.dto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('stripe/session')
  createStripeSession(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreatePaymentSessionDto,
  ) {
    return this.payments.createStripeSession(dto.orderId, dto.amount);
  }

  @Post('yookassa/payment')
  createYookassaPayment(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreatePaymentSessionDto,
  ) {
    return this.payments.createYookassaPayment(dto.orderId, dto.amount);
  }

  @Public()
  @Post('stripe/webhook')
  handleStripeWebhook(@Req() req: Request) {
    const signature = req.headers['stripe-signature'] as string;
    return this.payments.handleStripeWebhook(req.body, signature ?? '');
  }

  @Public()
  @Post('yookassa/webhook')
  handleYookassaWebhook(@Body() payload: unknown) {
    return this.payments.handleYookassaWebhook(payload);
  }
}
