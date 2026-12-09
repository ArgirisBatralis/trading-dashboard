import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card' },
  template: `
    <header class="header">
      <span class="header__brand">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            d="M3 17l6-6 4 4 8-8M15 7h6v6"
            fill="none"
            stroke="currentColor"
            stroke-width="2.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        Mock Trading Dashboard
      </span>

      @if (showMenuButton()) {
        <button
          #menuButton
          type="button"
          class="icon-btn"
          aria-controls="news-panel"
          [attr.aria-expanded]="menuOpen()"
          [attr.aria-label]="menuOpen() ? 'Close news' : 'Open news'"
          (click)="menuToggle.emit()"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>
      }
    </header>
  `,
  styles: `
    :host {
      padding-block: 0.75rem;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 2.5rem;
    }
    .header__brand {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--accent);
    }
  `,
})
export class Header {
  readonly showMenuButton = input(false);
  readonly menuOpen = input(false);
  readonly menuToggle = output<void>();

  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');

  focusMenuButton(): void {
    this.menuButton()?.nativeElement.focus();
  }
}
