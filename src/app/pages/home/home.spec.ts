import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home (compact layout)', () => {
  let fixture: ComponentFixture<Home>;
  let el: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    // Force the tablet/mobile layout; jsdom has no matchMedia.
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: true,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(Home);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => vi.unstubAllGlobals());

  const menuButton = () => el.querySelector<HTMLButtonElement>('[aria-controls="news-panel"]')!;
  const panel = () => el.querySelector<HTMLElement>('#news-panel')!;

  async function openNews(): Promise<void> {
    menuButton().click();
    await fixture.whenStable();
  }

  it('moves focus into the news panel when it opens', async () => {
    await openNews();

    expect(panel().classList).toContain('home__news--open');
    expect(menuButton().getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(panel());
  });

  it('closes on Escape and returns focus to the menu button', async () => {
    await openNews();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(panel().classList).not.toContain('home__news--open');
    expect(document.activeElement).toBe(menuButton());
  });

  it('ignores Escape while the panel is closed (e.g. when closing the deposit modal)', async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(document.activeElement).toBe(document.body);
  });
});
