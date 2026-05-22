import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import crypto from 'crypto';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const RazorpaySDK = require('razorpay');

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private razorpay: any = null;

  constructor(private config: ConfigService) {
    const keyId = this.config.get<string>('RAZORPAY_KEY_ID', '');
    const keySecret = this.config.get<string>('RAZORPAY_KEY_SECRET', '');
    if (keyId && keyId !== 'rzp_test_...' && keySecret && keySecret !== '...') {
      const RazorpayClass = RazorpaySDK.default ?? RazorpaySDK;
      this.razorpay = new RazorpayClass({ key_id: keyId, key_secret: keySecret });
    } else {
      this.logger.warn('Razorpay keys not configured — payment features disabled');
    }
  }

  async createOrder(amount: number, currency = 'INR', receipt: string) {
    if (!this.razorpay) {
      this.logger.warn('Razorpay not configured — returning mock order for demo');
      return { id: `mock_order_${Date.now()}`, amount: amount * 100, currency, receipt };
    }
    const order = await this.razorpay.orders.create({
      amount: amount * 100,
      currency,
      receipt,
      notes: { platform: 'hostify' },
    });
    this.logger.log(`Order created: ${order.id}`);
    return order;
  }

  verifyPayment(orderId: string, paymentId: string, signature: string): boolean {
    const body = `${orderId}|${paymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', this.config.get('RAZORPAY_KEY_SECRET', ''))
      .update(body)
      .digest('hex');
    return expectedSignature === signature;
  }

  async getSubscriptionAmount(tier: string, yearly: boolean): Promise<number> {
    const prices: Record<string, { monthly: number; yearly: number }> = {
      premium: { monthly: 499, yearly: 4999 },
      elite: { monthly: 999, yearly: 9999 },
    };
    return prices[tier]?.[yearly ? 'yearly' : 'monthly'] ?? 0;
  }
}
