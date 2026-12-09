import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { InfiniteScroll } from '../../../shared/infinite-scroll';
import { SORT_OPTIONS, isSortOrder } from '../data/article.model';
import { NewsStore } from '../data/news.store';

@Component({
  selector: 'app-news-widget',
  imports: [DatePipe, InfiniteScroll],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './news-widget.html',
  styleUrl: './news-widget.scss',
  host: { class: 'card card--fill', role: 'region', 'aria-labelledby': 'news-title' },
})
export class NewsWidget {
  protected readonly store = inject(NewsStore);
  protected readonly sortOptions = SORT_OPTIONS;

  /** Shows a close button (used when the widget lives in the mobile side menu). */
  readonly closable = input(false);
  readonly closed = output<void>();

  constructor() {
    if (!this.store.articles().length) this.store.loadMore();
  }

  protected onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isSortOrder(value)) this.store.setSortOrder(value);
  }
}
