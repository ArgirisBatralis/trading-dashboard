import { TestBed } from '@angular/core/testing';
import { ACCOUNT_STORAGE_KEY, AccountStore, INITIAL_ACCOUNT_STATE } from './account.store';

describe('AccountStore', () => {
  beforeEach(() => localStorage.clear());

  const createStore = () => TestBed.inject(AccountStore);

  it('starts with the initial mocked balance and no deposits', () => {
    const store = createStore();
    expect(store.balance()).toBe(INITIAL_ACCOUNT_STATE.balance);
    expect(store.deposits()).toEqual([]);
  });

  it('adds the deposit amount to the balance and records it newest first', () => {
    const store = createStore();
    store.deposit({ amount: 100, method: 'card' });
    const latest = store.deposit({ amount: 0.1, method: 'paypal', notes: '  bonus  ' });

    expect(store.balance()).toBe(INITIAL_ACCOUNT_STATE.balance + 100.1);
    expect(store.deposits().map((d) => d.id)).toEqual([latest.id, expect.any(String)]);
    expect(latest.notes).toBe('bonus');
  });

  it('omits blank notes', () => {
    const deposit = createStore().deposit({ amount: 5, method: 'card', notes: '   ' });
    expect(deposit.notes).toBeUndefined();
  });

  it('persists balance and history to localStorage', () => {
    createStore().deposit({ amount: 250, method: 'wire-transfer' });

    const saved = JSON.parse(localStorage.getItem(ACCOUNT_STORAGE_KEY)!);
    expect(saved.balance).toBe(INITIAL_ACCOUNT_STATE.balance + 250);
    expect(saved.deposits).toHaveLength(1);
  });

  it('restores persisted state on startup', () => {
    localStorage.setItem(
      ACCOUNT_STORAGE_KEY,
      JSON.stringify({
        balance: 42,
        deposits: [{ id: '1', createdAt: '2026-01-01T00:00:00Z', amount: 42, method: 'card' }],
      }),
    );

    const store = createStore();
    expect(store.balance()).toBe(42);
    expect(store.deposits()).toHaveLength(1);
  });

  it('falls back to the initial state when stored data is corrupt', () => {
    localStorage.setItem(ACCOUNT_STORAGE_KEY, '{"balance":"lots"}');
    expect(createStore().balance()).toBe(INITIAL_ACCOUNT_STATE.balance);
  });
});
