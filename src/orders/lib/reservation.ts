/** Quanto tempo a compra fica reservada enquanto a pessoa preenche e paga. */
export const RESERVATION_TTL_MS = 10 * 60_000;

/**
 * No Pix manual quem confirma é o organizador, olhando o extrato. A reserva
 * vale esse tempo a partir do momento em que o Pix é gerado.
 */
export const MANUAL_CONFIRMATION_TTL_MS = 24 * 60 * 60_000;

export const MANUAL_PIX_PAYMENT_PREFIX = 'manual_';
export const SELL_BY_EMAIL_PAYMENT_PREFIX = 'sbm:';

/** O comprador já recebeu os dados do Pix e pode ter pago fora do sistema. */
export function isAwaitingManualConfirmation(
  paymentId: string | null | undefined,
): boolean {
  return (
    !!paymentId &&
    (paymentId.startsWith(MANUAL_PIX_PAYMENT_PREFIX) ||
      paymentId.startsWith(SELL_BY_EMAIL_PAYMENT_PREFIX))
  );
}

/**
 * Prazo da reserva depois de gerar a cobrança. Só a primeira geração do Pix
 * manual estende: gerar o código de novo não renova o prazo, senão daria para
 * segurar o estoque para sempre.
 */
export function reservedUntilAfterCharge(input: {
  current: Date;
  previousPaymentId: string | null;
  newPaymentId: string;
  now: Date;
}): Date {
  const { current, previousPaymentId, newPaymentId, now } = input;
  if (!isAwaitingManualConfirmation(newPaymentId)) return current;
  if (isAwaitingManualConfirmation(previousPaymentId)) return current;
  return new Date(now.getTime() + MANUAL_CONFIRMATION_TTL_MS);
}
