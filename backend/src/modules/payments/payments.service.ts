import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createStripeSession(orderId: string, amount: number) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Simulate Stripe checkout session creation
    const sessionId = `cs_mock_${orderId}_${Date.now()}`;
    const url = `https://checkout.stripe.com/pay/${sessionId}`;

    return {
      id: sessionId,
      url,
      amount,
      orderId,
    };
  }

  async createYookassaPayment(orderId: string, amount: number) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Simulate YooKassa payment creation
    const paymentId = `yk_mock_${orderId}_${Date.now()}`;
    const confirmationUrl = `https://yookassa.ru/checkout/${paymentId}`;

    return {
      id: paymentId,
      confirmationUrl,
      amount,
      orderId,
    };
  }

  async handleStripeWebhook(payload: unknown, signature: string) {
    // Simulate webhook verification and handling
    // In production: verify signature with Stripe SDK
    const event = payload as { type?: string; data?: { object?: { id?: string } } };
    const sessionId = event?.data?.object?.id;

    if (!sessionId) {
      return { received: true };
    }

    // Extract orderId from mock session format: cs_mock_{orderId}_{timestamp}
    const match = sessionId.match(/^cs_mock_(.+)_\d+$/);
    const orderId = match?.[1];

    if (orderId) {
      await this.prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'PAID',
          paymentId: sessionId,
        },
      });
    }

    return { received: true };
  }

  async handleYookassaWebhook(payload: unknown) {
    // Simulate YooKassa webhook handling
    const event = payload as { object?: { id?: string; status?: string } };
    const paymentId = event?.object?.id;
    const status = event?.object?.status;

    if (!paymentId || status !== 'succeeded') {
      return { received: true };
    }

    // Extract orderId from mock format: yk_mock_{orderId}_{timestamp}
    const match = paymentId.match(/^yk_mock_(.+)_\d+$/);
    const orderId = match?.[1];

    if (orderId) {
      await this.prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'PAID',
          paymentId,
        },
      });
    }

    return { received: true };
  }
}
