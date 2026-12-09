import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';

/**
 * Place on a sentinel element at the end of a scrollable list. Emits `scrolled` when the
 * sentinel comes within `threshold` px of the visible area of `scrollRoot`.
 *
 * Tip: render the sentinel only while more data can be loaded (`@if (hasMore && !loading)`).
 * Each re-creation observes afresh, so short pages that don't fill the container keep loading.
 */
@Directive({ selector: '[appInfiniteScroll]' })
export class InfiniteScroll {
  readonly scrollRoot = input<HTMLElement | null>(null);
  readonly threshold = input(200);
  readonly scrolled = output<void>();

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) this.scrolled.emit();
        },
        { root: this.scrollRoot(), rootMargin: `${this.threshold()}px 0px` },
      );
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
