import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AccountStore } from '../data/account.store';
import { depositMethodLabel } from '../data/deposit.model';

@Component({
  selector: 'app-deposit-history',
  imports: [CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card card--fill', role: 'region', 'aria-labelledby': 'deposit-history-title' },
  template: `
    <h2 id="deposit-history-title" class="card__title">Deposit History</h2>

    <div class="card__scroll" tabindex="0">
      @if (deposits().length) {
        <ul class="history">
          @for (deposit of deposits(); track deposit.id) {
            <li class="history__item">
              <div class="history__row">
                <span class="history__amount">+{{ deposit.amount | currency: 'EUR' }}</span>
                <span class="badge">{{ methodLabel(deposit.method) }}</span>
              </div>
              <time class="history__date" [attr.datetime]="deposit.createdAt">
                {{ deposit.createdAt | date: 'medium' }}
              </time>
              @if (deposit.notes) {
                <p class="history__notes">{{ deposit.notes }}</p>
              }
            </li>
          }
        </ul>
      } @else {
        <p class="empty">No deposits yet. Use the Deposit button to fund your account.</p>
      }
    </div>
  `,
  styles: `
    .history {
      display: grid;
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .history__item {
      padding: 0.75rem 1rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface-raised);
    }
    .history__row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .history__amount {
      font-weight: 600;
      color: var(--positive);
      font-variant-numeric: tabular-nums;
    }
    .history__date {
      display: block;
      margin-top: 0.25rem;
      font-size: 0.8125rem;
      color: var(--text-muted);
    }
    .history__notes {
      margin: 0.5rem 0 0;
      font-size: 0.875rem;
      white-space: pre-line;
      overflow-wrap: anywhere;
    }
  `,
})
export class DepositHistory {
  protected readonly deposits = inject(AccountStore).deposits;
  protected readonly methodLabel = depositMethodLabel;
}
