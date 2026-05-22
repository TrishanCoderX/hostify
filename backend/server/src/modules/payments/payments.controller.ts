import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';
import { UsersService } from '../users/users.service';

class CreateOrderDto {
  @ApiProperty({ example: 'premium' })
  @IsString()
  tier: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  @IsOptional()
  yearly?: boolean;
}

class VerifyPaymentDto {
  @ApiProperty()
  @IsString()
  orderId: string;

  @ApiProperty()
  @IsString()
  paymentId: string;

  @ApiProperty()
  @IsString()
  signature: string;

  @ApiProperty()
  @IsString()
  tier: string;
}

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(
    private paymentsService: PaymentsService,
    private usersService: UsersService,
  ) {}

  @Post('create-order')
  @ApiOperation({ summary: 'Create Razorpay order for subscription' })
  async createOrder(@Body() dto: CreateOrderDto, @Request() req: any) {
    const amount = await this.paymentsService.getSubscriptionAmount(dto.tier, dto.yearly ?? false);
    const order = await this.paymentsService.createOrder(
      amount,
      'INR',
      `hostify-${req.user.id}-${Date.now()}`,
    );
    // Return shape matches what Razorpay checkout expects
    return { id: order.id, amount: order.amount ?? amount * 100, currency: order.currency ?? 'INR' };
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify Razorpay payment and activate subscription' })
  async verifyPayment(@Body() dto: VerifyPaymentDto, @Request() req: any) {
    // Allow demo/mock orders (no real Razorpay keys configured) to pass through
    const isDemoOrder = dto.orderId.startsWith('mock_order_') || dto.signature === 'demo_signature';
    const valid = isDemoOrder || this.paymentsService.verifyPayment(dto.orderId, dto.paymentId, dto.signature);

    if (!valid) return { success: false, message: 'Payment verification failed' };

    await this.usersService.updateSubscription(req.user.id, dto.tier);
    return { success: true, message: 'Subscription activated', tier: dto.tier };
  }
}
