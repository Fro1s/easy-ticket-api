import {
  isAwaitingManualConfirmation,
  reservedUntilAfterCharge,
} from './reservation';

const now = new Date('2026-12-28T12:00:00Z');
const current = new Date('2026-12-28T12:08:00Z');

describe('reservedUntilAfterCharge', () => {
  it('dá 24 horas quando o Pix manual é gerado', () => {
    expect(
      reservedUntilAfterCharge({
        current,
        previousPaymentId: null,
        newPaymentId: 'manual_o1',
        now,
      }),
    ).toEqual(new Date('2026-12-29T12:00:00Z'));
  });

  it('não renova o prazo quando o Pix manual é gerado de novo', () => {
    expect(
      reservedUntilAfterCharge({
        current,
        previousPaymentId: 'manual_o1',
        newPaymentId: 'manual_o1',
        now,
      }),
    ).toBe(current);
  });

  it('mantém o prazo curto quando o gateway confirma sozinho', () => {
    expect(
      reservedUntilAfterCharge({
        current,
        previousPaymentId: null,
        newPaymentId: 'pix_char_123',
        now,
      }),
    ).toBe(current);
  });
});

describe('isAwaitingManualConfirmation', () => {
  it.each([
    ['manual_o1', true],
    ['sbm:abc', true],
    ['pix_char_123', false],
    [null, false],
  ])('%s -> %s', (id, expected) => {
    expect(isAwaitingManualConfirmation(id)).toBe(expected);
  });
});
