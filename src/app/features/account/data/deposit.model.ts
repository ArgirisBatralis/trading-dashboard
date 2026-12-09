export const DEPOSIT_METHODS = [
  { value: 'card', label: 'Card' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'wire-transfer', label: 'Wire Transfer' },
] as const;

export type DepositMethod = (typeof DEPOSIT_METHODS)[number]['value'];

export const MIN_DEPOSIT_AMOUNT = 0.01;
export const MAX_DEPOSIT_AMOUNT = 10_000;
export const MAX_DEPOSIT_NOTES_LENGTH = 350;

export interface DepositRequest {
  amount: number;
  method: DepositMethod;
  notes?: string;
}

export interface Deposit extends DepositRequest {
  id: string;
  /** ISO-8601 timestamp. */
  createdAt: string;
}

export function depositMethodLabel(method: DepositMethod): string {
  return DEPOSIT_METHODS.find((m) => m.value === method)?.label ?? method;
}

export function isDepositMethod(value: unknown): value is DepositMethod {
  return DEPOSIT_METHODS.some((m) => m.value === value);
}
