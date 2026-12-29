import { BadRequestException, Injectable } from '@nestjs/common';
import {
  CreatePaymentInput,
  PaymentChargeInfo,
  PaymentsProvider,
} from '../payments.types';
import { PaymentMethod } from '../../common/enums/payment-method.enum';
import { buildEventPixCode } from '../lib/build-event-pix-code';
import {
  MANUAL_CONFIRMATION_TTL_MS,
  MANUAL_PIX_PAYMENT_PREFIX,
} from '../../orders/lib/reservation';

/**
 * Generates a static BR-Code (PIX copy-paste) using the event's configured PIX
 * key. Confirmation is manual via /producer/orders/:id/confirm-manual-payment.
 */
@Injectable()
export class ManualPixProvider implements PaymentsProvider {
  readonly name = 'MANUAL_PIX';

  async createCharge(input: CreatePaymentInput): Promise<PaymentChargeInfo> {
    if (input.method !== PaymentMethod.PIX) {
      throw new BadRequestException(
        'manual provider only supports PIX payments',
      );
    }
    const event = input.event;
    if (!event.pixKey) {
      throw new BadRequestException('event has no PIX key configured');
    }

    const copyPaste = buildEventPixCode({
      orderId: input.orderId,
      totalCents: input.totalCents,
      event: { ...event, pixKey: event.pixKey },
    });

    return {
      provider: this.name,
      paymentId: `${MANUAL_PIX_PAYMENT_PREFIX}${input.orderId}`,
      method: PaymentMethod.PIX,
      status: 'PENDING',
      copyPaste,
      expiresAt: new Date(
        Date.now() + MANUAL_CONFIRMATION_TTL_MS,
      ).toISOString(),
    };
  }
}
