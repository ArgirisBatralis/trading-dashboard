import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { AccountStore } from '../data/account.store';
import {
  DEPOSIT_METHODS,
  DepositMethod,
  MAX_DEPOSIT_AMOUNT,
  MAX_DEPOSIT_NOTES_LENGTH,
  MIN_DEPOSIT_AMOUNT,
} from '../data/deposit.model';
import { maxDecimals } from './max-decimals.validator';

/**
 * Routed modal (`/deposit`). Uses the native `<dialog>` element for focus trapping,
 * Escape handling and the backdrop; closing the modal simply navigates back home.
 */
@Component({
  selector: 'app-deposit-modal',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './deposit-modal.html',
  styleUrl: './deposit-modal.scss',
})
export class DepositModal {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly accountStore = inject(AccountStore);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly methods = DEPOSIT_METHODS;
  protected readonly limits = {
    minAmount: MIN_DEPOSIT_AMOUNT,
    maxAmount: MAX_DEPOSIT_AMOUNT,
    maxNotes: MAX_DEPOSIT_NOTES_LENGTH,
  };

  protected readonly form = this.fb.group({
    amount: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(MIN_DEPOSIT_AMOUNT),
      Validators.max(MAX_DEPOSIT_AMOUNT),
      maxDecimals(2),
    ]),
    method: this.fb.control<DepositMethod | null>(null, Validators.required),
    notes: ['', Validators.maxLength(MAX_DEPOSIT_NOTES_LENGTH)],
  });

  protected readonly notesLength = toSignal(
    this.form.controls.notes.valueChanges.pipe(map((notes) => notes.length)),
    { initialValue: 0 },
  );

  /** True when the modal was opened from within the app, so there is a page to go back to. */
  private readonly openedInApp = !!this.router.currentNavigation()?.previousNavigation;
  private closing = false;

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected submit(): void {
    // Navigation away is async; ignore repeat submits (double-click, Enter) in the meantime.
    if (this.closing) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { amount, method, notes } = this.form.getRawValue();
    this.accountStore.deposit({ amount: amount!, method: method!, notes });
    this.close();
  }

  /**
   * Leaves `/deposit` without leaving it in the history, so the browser's Back button
   * never reopens the modal: step back when opened in-app, otherwise replace the entry.
   */
  protected close(): void {
    if (this.closing) return;
    this.closing = true;

    if (this.openedInApp) {
      this.location.back();
    } else {
      void this.router.navigateByUrl('/', { replaceUrl: true });
    }
  }

  /** Native `cancel` fires on Escape; route instead so URL and UI stay in sync. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  /** Clicks on the `<dialog>` element itself (not its content) land on the backdrop. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }

  protected showErrors(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }
}
