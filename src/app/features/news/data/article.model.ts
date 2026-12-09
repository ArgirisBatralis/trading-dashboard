export interface Article {
  id: number;
  title: string;
  url: string;
  imageUrl: string | null;
  source: string;
  summary: string;
  /** ISO-8601 timestamp. */
  publishedAt: string;
}

export interface ArticlePage {
  articles: Article[];
  hasMore: boolean;
}

export type SortOrder = 'newest' | 'oldest';

export const SORT_OPTIONS: readonly { value: SortOrder; label: string }[] = [
  { value: 'newest', label: 'Newest → oldest' },
  { value: 'oldest', label: 'Oldest → newest' },
];

export function isSortOrder(value: unknown): value is SortOrder {
  return value === 'newest' || value === 'oldest';
}
