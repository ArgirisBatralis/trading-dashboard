import { Injectable, computed, inject, signal } from '@angular/core';
import { LocalStorage } from '../../../core/storage/local-storage';
import { Deposit, DepositRequest, isDepositMethod } from './deposit.model';

export interface AccountState {
  balance: number;
  /** Newest first. */
  deposits: Deposit[];
}

export const ACCOUNT_STORAGE_KEY = 'mtd.account';
export const INITIAL_ACCOUNT_STATE: AccountState = { balance: 2_500, deposits: [] };

/** Single source of truth for the (mocked) user's balance and deposit history. */
@Injectable({ providedIn: 'root' })
export class AccountStore {
  private readonly storage = inject(LocalStorage);
  private readonly state = signal<AccountState>(
    this.storage.read(ACCOUNT_STORAGE_KEY, isAccountState) ?? INITIAL_ACCOUNT_STATE,
  );

  readonly balance = computed(() => this.state().balance);
  readonly deposits = computed(() => this.state().deposits);

  deposit(request: DepositRequest): Deposit {
    const deposit: Deposit = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      amount: roundToCents(request.amount),
      method: request.method,
      ...(request.notes?.trim() ? { notes: request.notes.trim() } : {}),
    };

    this.state.update(({ balance, deposits }) => ({
      balance: roundToCents(balance + deposit.amount),
      deposits: [deposit, ...deposits],
    }));
    // Persist synchronously so the data survives an immediate refresh.
    this.storage.write(ACCOUNT_STORAGE_KEY, this.state());

    return deposit;
  }
}

/** Avoids floating point drift (e.g. 0.1 + 0.2) when accumulating currency amounts. */
function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

function isAccountState(value: unknown): value is AccountState {
  if (typeof value !== 'object' || value === null) return false;
  const { balance, deposits } = value as Partial<AccountState>;
  return typeof balance === 'number' && Array.isArray(deposits) && deposits.every(isDeposit);
}

function isDeposit(value: unknown): value is Deposit {
  if (typeof value !== 'object' || value === null) return false;
  const d = value as Partial<Deposit>;
  return (
    typeof d.id === 'string' &&
    typeof d.createdAt === 'string' &&
    typeof d.amount === 'number' &&
    isDepositMethod(d.method) &&
    (d.notes === undefined || typeof d.notes === 'string')
  );
}
