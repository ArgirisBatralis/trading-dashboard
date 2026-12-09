import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { COMPACT_LAYOUT_QUERY, injectMediaQuery } from '../../shared/media-query';
import { DepositHistory } from '../../features/account/deposit-history/deposit-history';
import { MyAccount } from '../../features/account/my-account/my-account';
import { NewsWidget } from '../../features/news/news-widget/news-widget';
import { Header } from '../../layout/header/header';

/**
 * Dashboard shell. On desktop the News widget sits in the grid; on tablet/mobile the same
 * instance becomes an off-canvas side menu toggled from the header (no duplicate fetching).
 * The child `<router-outlet>` hosts the routed deposit modal on top of the dashboard.
 */
@Component({
  selector: 'app-home',
  imports: [RouterOutlet, Header, MyAccount, DepositHistory, NewsWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
  host: { '(document:keydown.escape)': 'closeNews()' },
})
export class Home {
  private readonly injector = inject(Injector);
  private readonly header = viewChild.required(Header);
  private readonly newsPanel = viewChild.required<ElementRef<HTMLElement>>('newsPanel');

  protected readonly isCompact = injectMediaQuery(COMPACT_LAYOUT_QUERY);
  protected readonly newsOpen = signal(false);

  constructor() {
    // The side menu only exists in the compact layout; reset it when growing to desktop.
    effect(() => {
      if (!this.isCompact()) this.newsOpen.set(false);
    });
  }

  protected toggleNews(): void {
    if (this.newsOpen()) {
      this.closeNews();
      return;
    }

    this.newsOpen.set(true);
    // The panel is `inert` until the next render, so move focus into it afterwards.
    afterNextRender(() => this.newsPanel().nativeElement.focus(), { injector: this.injector });
  }

  protected closeNews(): void {
    if (!this.newsOpen()) return;

    // Return focus to the menu button, unless the user has already moved it elsewhere.
    const active = document.activeElement;
    const restoreFocus =
      !active || active === document.body || this.newsPanel().nativeElement.contains(active);

    this.newsOpen.set(false);
    if (restoreFocus) this.header().focusMenuButton();
  }
}
