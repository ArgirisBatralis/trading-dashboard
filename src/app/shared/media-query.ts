import { DestroyRef, Signal, inject, signal } from '@angular/core';

export const COMPACT_LAYOUT_QUERY = '(max-width: 1023.98px)';

/** Exposes a CSS media query as a signal. Must be called in an injection context. */
export function injectMediaQuery(query: string): Signal<boolean> {
  if (typeof window === 'undefined' || !window.matchMedia) return signal(false).asReadonly();

  const mql = window.matchMedia(query);
  const matches = signal(mql.matches);
  const onChange = (event: MediaQueryListEvent) => matches.set(event.matches);

  mql.addEventListener('change', onChange);
  inject(DestroyRef).onDestroy(() => mql.removeEventListener('change', onChange));

  return matches.asReadonly();
}
