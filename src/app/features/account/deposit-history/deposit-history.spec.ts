import { TestBed } from '@angular/core/testing';
import { AccountStore } from '../data/account.store';
import { DepositHistory } from './deposit-history';

describe('DepositHistory', () => {
  beforeEach(() => localStorage.clear());

  const render = async () => {
    const fixture = TestBed.createComponent(DepositHistory);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  it('shows an empty state when there are no deposits', async () => {
    expect((await render()).textContent).toContain('No deposits yet.');
  });

  it('lists deposits newest first with date, amount, method and notes', async () => {
    const store = TestBed.inject(AccountStore);
    const first = store.deposit({ amount: 100, method: 'card' });
    store.deposit({ amount: 25.5, method: 'wire-transfer', notes: 'Salary' });

    const items = [...(await render()).querySelectorAll('li')];

    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('+€25.50');
    expect(items[0].textContent).toContain('Wire Transfer');
    expect(items[0].textContent).toContain('Salary');
    expect(items[1].textContent).toContain('+€100.00');
    expect(items[1].textContent).toContain('Card');
    expect(items[1].querySelector('time')!.getAttribute('datetime')).toBe(first.createdAt);
    expect(items[1].querySelector('.history__notes')).toBeNull();
  });
});
