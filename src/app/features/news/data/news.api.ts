import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Article, ArticlePage, SortOrder } from './article.model';

export const NEWS_API_URL = 'https://api.spaceflightnewsapi.net/v4/articles/';

/** Raw shape returned by the Spaceflight News API (only the fields we use). */
interface ArticleDto {
  id: number;
  title: string;
  url: string;
  image_url: string | null;
  news_site: string;
  summary: string;
  published_at: string;
}

interface PaginatedArticlesDto {
  count: number;
  next: string | null;
  results: ArticleDto[];
}

export interface ArticleQuery {
  offset: number;
  limit: number;
  sort: SortOrder;
}

@Injectable({ providedIn: 'root' })
export class NewsApi {
  private readonly http = inject(HttpClient);

  getArticles({ offset, limit, sort }: ArticleQuery): Observable<ArticlePage> {
    const params = new HttpParams()
      .set('limit', limit)
      .set('offset', offset)
      .set('ordering', sort === 'newest' ? '-published_at' : 'published_at');

    return this.http.get<PaginatedArticlesDto>(NEWS_API_URL, { params }).pipe(
      map((page) => ({
        articles: page.results.map(toArticle),
        hasMore: page.next !== null,
      })),
    );
  }
}

function toArticle(dto: ArticleDto): Article {
  return {
    id: dto.id,
    title: dto.title,
    url: dto.url,
    imageUrl: dto.image_url || null,
    source: dto.news_site,
    summary: dto.summary,
    publishedAt: dto.published_at,
  };
}
