import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountStore } from '../data/account.store';

@Component({
  selector: 'app-my-account',
  imports: [CurrencyPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', role: 'region', 'aria-labelledby': 'my-account-title' },
  template: `
    <h2 id="my-account-title" class="card__title">My Account</h2>
    <div class="account">
      <div>
        <p class="account__label">Available balance</p>
        <p class="account__balance" aria-live="polite">{{ balance() | currency: 'EUR' }}</p>
      </div>
      <a class="btn btn--primary" routerLink="/deposit">Deposit</a>
    </div>
  `,
  styles: `
    .account {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem 1.5rem;
    }
    .account__label {
      margin: 0;
      color: var(--text-muted);
      font-size: 0.875rem;
    }
    .account__balance {
      margin: 0.125rem 0 0;
      font-size: clamp(1.5rem, 4vw, 2.25rem);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class MyAccount {
  protected readonly balance = inject(AccountStore).balance;
}
