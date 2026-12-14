import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageResult } from '../models';

@Service()
export class ApiService {
  private readonly http = inject(HttpClient);

  get<T>(path: string, query: Record<string, string | number | undefined> = {}): Observable<T> {
    return this.http.get<T>(this.url(path), { params: this.params(query) });
  }

  loginToken(email: string, password: string): Observable<string> {
    return this.http.post(
      this.url('/authentication/login'),
      { email, password },
      { responseType: 'text' },
    );
  }

  page<T>(
    path: string,
    query: Record<string, string | number | undefined> = {},
  ): Observable<PageResult<T>> {
    return this.http
      .get<T[]>(this.url(path), { params: this.params(query), observe: 'response' })
      .pipe(map((response) => this.pageResult(response)));
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.url(path), body);
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.url(path), body);
  }

  patch<T>(path: string, body?: unknown): Observable<T> {
    return this.http.patch<T>(this.url(path), body ?? null);
  }

  delete(path: string): Observable<void> {
    return this.http.delete<void>(this.url(path));
  }

  private url(path: string): string {
    return `${environment.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  }

  private params(query: Record<string, string | number | undefined>): HttpParams {
    return Object.entries(query).reduce((params, [key, value]) => {
      return value === undefined || value === '' ? params : params.set(key, String(value));
    }, new HttpParams());
  }

  private pageResult<T>(response: HttpResponse<T[]>): PageResult<T> {
    return {
      items: response.body ?? [],
      totalCount: Number(response.headers.get('X-Total-Count') ?? 0),
      totalPages: Number(response.headers.get('X-Total-Pages') ?? 0),
      responseTimeMs: Number(response.headers.get('X-Response-Time-Ms')) || null,
    };
  }
}
