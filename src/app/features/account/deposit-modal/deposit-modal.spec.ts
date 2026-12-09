import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AccountStore } from '../data/account.store';
import { DepositModal } from './deposit-modal';

describe('DepositModal', () => {
  let fixture: ComponentFixture<DepositModal>;
  let el: HTMLElement;
  let store: AccountStore;
  let router: Router;

  beforeAll(() => {
    // jsdom does not implement modal dialogs.
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
  });

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    store = TestBed.inject(AccountStore);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(DepositModal);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  const input = <T extends HTMLElement>(selector: string) => el.querySelector<T>(selector)!;

  function fill(amount: string, method: string, notes = ''): void {
    const amountInput = input<HTMLInputElement>('#deposit-amount');
    amountInput.value = amount;
    amountInput.dispatchEvent(new Event('input'));

    const methodSelect = input<HTMLSelectElement>('#deposit-method');
    methodSelect.selectedIndex = [...methodSelect.options].findIndex((o) => o.text === method);
    methodSelect.dispatchEvent(new Event('change'));

    const notesInput = input<HTMLTextAreaElement>('#deposit-notes');
    notesInput.value = notes;
    notesInput.dispatchEvent(new Event('input'));
  }

  async function submit(): Promise<void> {
    input<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('opens as a modal dialog', () => {
    expect(input<HTMLDialogElement>('dialog').open).toBe(true);
  });

  it('deposits, updates the balance and closes on a valid submit', async () => {
    const initial = store.balance();
    fill('150.50', 'PayPal', 'Monthly top-up');
    await submit();

    expect(store.balance()).toBe(initial + 150.5);
    expect(store.deposits()[0]).toMatchObject({
      amount: 150.5,
      method: 'paypal',
      notes: 'Monthly top-up',
    });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/', { replaceUrl: true });
  });

  it('shows errors and does not deposit when the form is invalid', async () => {
    const initial = store.balance();
    await submit();

    expect(store.balance()).toBe(initial);
    expect(el.textContent).toContain('Please enter an amount.');
    expect(el.textContent).toContain('Please choose a deposit method.');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('rejects amounts above €10,000', async () => {
    fill('10000.01', 'Card');
    await submit();

    expect(el.textContent).toContain('The maximum deposit is €10,000.');
    expect(store.deposits()).toHaveLength(0);
  });

  it('closes via the close button, replacing /deposit in history when opened directly', () => {
    input<HTMLButtonElement>('[aria-label="Close deposit dialog"]').click();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/', { replaceUrl: true });
  });

  it('deposits only once when submitted repeatedly before navigation completes', async () => {
    fill('100', 'Card');
    input<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    input<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(store.deposits()).toHaveLength(1);
  });

  it('shows the minimum amount when the amount is below €0.01', async () => {
    fill('0.001', 'Card');
    await submit();

    expect(el.textContent).toContain('The minimum deposit is €0.01.');
  });

  it('closes only once, even if triggered repeatedly', () => {
    const close = input<HTMLButtonElement>('[aria-label="Close deposit dialog"]');
    close.click();
    close.click();
    expect(router.navigateByUrl).toHaveBeenCalledTimes(1);
  });
});

describe('DepositModal opened from within the app', () => {
  @Component({ template: '' })
  class Dashboard {}

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
  });

  it('steps back in history on close, so Back does not reopen the modal', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Dashboard },
          { path: 'deposit', component: DepositModal },
        ]),
        provideLocationMocks(),
      ],
    });
    const harness = await RouterTestingHarness.create('/');
    const location = TestBed.inject(Location);
    await harness.navigateByUrl('/deposit', DepositModal);
    expect(location.path()).toBe('/deposit');
    const back = vi.spyOn(location, 'back');
    const navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');

    harness
      .routeNativeElement!.querySelector<HTMLButtonElement>('[aria-label="Close deposit dialog"]')!
      .click();
    await harness.fixture.whenStable();

    expect(back).toHaveBeenCalledTimes(1);
    expect(navigateByUrl).not.toHaveBeenCalled();
    expect(location.path()).toBe('/');
  });
});
