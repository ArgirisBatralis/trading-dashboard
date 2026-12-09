import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NEWS_API_URL } from './news.api';
import { NEWS_PAGE_SIZE, NEWS_SORT_STORAGE_KEY, NewsStore } from './news.store';

const dto = (id: number) => ({
  id,
  title: `Article ${id}`,
  url: `https://example.com/${id}`,
  image_url: '',
  news_site: 'Example',
  summary: '',
  published_at: '2026-01-01T00:00:00Z',
});

const page = (ids: number[], next: string | null = 'next') => ({
  count: 100,
  next,
  results: ids.map(dto),
});

describe('NewsStore', () => {
  let store: NewsStore;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(NewsStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const expectPage = (offset: number, ordering: string) =>
    http.expectOne(
      (req) =>
        req.url === NEWS_API_URL &&
        req.params.get('offset') === String(offset) &&
        req.params.get('limit') === String(NEWS_PAGE_SIZE) &&
        req.params.get('ordering') === ordering,
    );

  it('loads pages sequentially and appends results', () => {
    store.loadMore();
    expect(store.loading()).toBe(true);
    expectPage(0, '-published_at').flush(page([1, 2]));

    store.loadMore();
    expectPage(2, '-published_at').flush(page([3], null));

    expect(store.articles().map((a) => a.id)).toEqual([1, 2, 3]);
    expect(store.articles()[0].imageUrl).toBeNull();
    expect(store.hasMore()).toBe(false);
  });

  it('skips duplicates when the feed shifts between pages, but advances the offset', () => {
    store.loadMore();
    expectPage(0, '-published_at').flush(page([1, 2]));

    // A new article was published, pushing article 2 onto the next page.
    store.loadMore();
    expectPage(2, '-published_at').flush(page([2, 3]));

    expect(store.articles().map((a) => a.id)).toEqual([1, 2, 3]);

    // The offset counts server rows received (4), not unique articles kept (3).
    store.loadMore();
    expectPage(4, '-published_at').flush(page([4], null));
  });

  it('ignores loadMore while a request is in flight', () => {
    store.loadMore();
    store.loadMore();
    expectPage(0, '-published_at').flush(page([1]));
  });

  it('resets and reloads with the new ordering, persisting the preference', () => {
    store.loadMore();
    const stale = expectPage(0, '-published_at');

    store.setSortOrder('oldest');
    expect(stale.cancelled).toBe(true);
    expectPage(0, 'published_at').flush(page([9]));

    expect(store.articles().map((a) => a.id)).toEqual([9]);
    expect(JSON.parse(localStorage.getItem(NEWS_SORT_STORAGE_KEY)!)).toBe('oldest');
  });

  it('restores the persisted sort order', () => {
    localStorage.setItem(NEWS_SORT_STORAGE_KEY, JSON.stringify('oldest'));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    expect(TestBed.inject(NewsStore).sortOrder()).toBe('oldest');
  });

  it('exposes an error and recovers on retry', () => {
    store.loadMore();
    expectPage(0, '-published_at').error(new ProgressEvent('error'));
    expect(store.error()).toBeTruthy();

    store.loadMore(); // blocked while errored
    store.retry();
    expectPage(0, '-published_at').flush(page([1]));
    expect(store.error()).toBeNull();
    expect(store.articles()).toHaveLength(1);
  });
});
