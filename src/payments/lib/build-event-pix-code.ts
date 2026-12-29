import { buildPixBrCode } from './build-pix-brcode';

type PixInput = Parameters<typeof buildPixBrCode>[0];

/** Pix copia e cola de um pedido, com a chave que o organizador cadastrou. */
export function buildEventPixCode(input: {
  orderId: string;
  totalCents: number;
  event: {
    pixKey: string;
    pixKeyType: PixInput['keyType'];
    pixHolderName: string | null;
    venueCity?: string | null;
  };
}): string {
  return buildPixBrCode({
    key: input.event.pixKey,
    keyType: input.event.pixKeyType,
    holderName: input.event.pixHolderName ?? 'EASY TICKET',
    city: input.event.venueCity ?? 'SAO PAULO',
    amountCents: input.totalCents,
    txid: input.orderId,
  });
}
