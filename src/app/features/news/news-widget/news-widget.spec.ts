import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NEWS_API_URL } from '../data/news.api';
import { NewsWidget } from './news-widget';

const page = (ids: number[]) => ({
  count: ids.length,
  next: null,
  results: ids.map((id) => ({
    id,
    title: `Article ${id}`,
    url: `https://example.com/${id}`,
    image_url: null,
    news_site: 'Example',
    summary: '',
    published_at: '2026-01-01T00:00:00Z',
  })),
});

describe('NewsWidget', () => {
  let fixture: ComponentFixture<NewsWidget>;
  let el: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NewsWidget);
    el = fixture.nativeElement;

    http.expectOne((req) => req.url === NEWS_API_URL).flush(page([1, 2]));
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('renders each article as an external link opening in a new tab', () => {
    const links = [...el.querySelectorAll<HTMLAnchorElement>('a.article')];

    expect(links.map((a) => a.textContent)).toEqual([
      expect.stringContaining('Article 1'),
      expect.stringContaining('Article 2'),
    ]);
    expect(links[0].href).toBe('https://example.com/1');
    expect(links[0].target).toBe('_blank');
    expect(links[0].rel).toContain('noopener');
  });

  it('reloads with the chosen sort order', async () => {
    const select = el.querySelector('select')!;
    select.value = 'oldest';
    select.dispatchEvent(new Event('change'));

    http.expectOne((req) => req.params.get('ordering') === 'published_at').flush(page([9]));
    await fixture.whenStable();

    expect(el.querySelectorAll('a.article')).toHaveLength(1);
    expect(el.textContent).toContain('Article 9');
  });

  it('shows the end-of-feed message when there are no more pages', () => {
    expect(el.textContent).toContain("You're all caught up.");
  });
});
