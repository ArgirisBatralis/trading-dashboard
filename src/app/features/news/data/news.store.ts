import { Injectable, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { LocalStorage } from '../../../core/storage/local-storage';
import { Article, SortOrder, isSortOrder } from './article.model';
import { NewsApi } from './news.api';

export const NEWS_SORT_STORAGE_KEY = 'mtd.news.sort';
export const NEWS_PAGE_SIZE = 15;

/** Paginated, sortable news feed state. The sort preference is persisted. */
@Injectable({ providedIn: 'root' })
export class NewsStore {
  private readonly api = inject(NewsApi);
  private readonly storage = inject(LocalStorage);
  private pendingRequest?: Subscription;
  /** Server-side offset; tracked separately because duplicates are filtered client-side. */
  private nextOffset = 0;

  private readonly _sortOrder = signal<SortOrder>(
    this.storage.read(NEWS_SORT_STORAGE_KEY, isSortOrder) ?? 'newest',
  );
  private readonly _articles = signal<Article[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _hasMore = signal(true);

  readonly sortOrder = this._sortOrder.asReadonly();
  readonly articles = this._articles.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly hasMore = this._hasMore.asReadonly();

  /** Loads the next page. No-op while a request is in flight, after an error, or at the end. */
  loadMore(): void {
    if (this._loading() || this._error() || !this._hasMore()) return;

    this._loading.set(true);
    this.pendingRequest = this.api
      .getArticles({
        offset: this.nextOffset,
        limit: NEWS_PAGE_SIZE,
        sort: this._sortOrder(),
      })
      .subscribe({
        next: ({ articles, hasMore }) => {
          this.nextOffset += articles.length;
          // De-duplicate in case the feed shifted between page requests.
          const known = new Set(this._articles().map((a) => a.id));
          this._articles.update((current) => [
            ...current,
            ...articles.filter((a) => !known.has(a.id)),
          ]);
          this._hasMore.set(hasMore && articles.length > 0);
          this._loading.set(false);
        },
        error: () => {
          this._error.set('Could not load news. Please try again.');
          this._loading.set(false);
        },
      });
  }

  retry(): void {
    this._error.set(null);
    this.loadMore();
  }

  setSortOrder(order: SortOrder): void {
    if (order === this._sortOrder()) return;

    this._sortOrder.set(order);
    this.storage.write(NEWS_SORT_STORAGE_KEY, order);
    this.reset();
    this.loadMore();
  }

  private reset(): void {
    // Drop any in-flight page for the previous ordering so it can't be appended.
    this.pendingRequest?.unsubscribe();
    this.nextOffset = 0;
    this._articles.set([]);
    this._hasMore.set(true);
    this._error.set(null);
    this._loading.set(false);
  }
}
