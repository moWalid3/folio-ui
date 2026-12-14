import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import {
  PageResult,
  ReadAuthor,
  ReadBook,
  ReadCategory,
  ReadLoan,
  ReadMember,
} from '../models/library.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly api = inject(ApiService);

  books(query: Record<string, string | number | undefined> = {}): Observable<PageResult<ReadBook>> {
    return this.api.page<ReadBook>('/books', query);
  }

  allBooks(): Observable<ReadBook[]> {
    return this.books({ pageNumber: 1, pageSize: 50 }).pipe(
      switchMap((firstPage) => {
        const laterPages = Array.from(
          { length: Math.max(0, firstPage.totalPages - 1) },
          (_, index) => this.books({ pageNumber: index + 2, pageSize: 50 }),
        );
        return laterPages.length
          ? forkJoin(laterPages).pipe(
              map((pages) => [...firstPage.items, ...pages.flatMap((page) => page.items)]),
            )
          : of(firstPage.items);
      }),
    );
  }

  allAuthors(): Observable<ReadAuthor[]> {
    return this.authors({ pageNumber: 1, pageSize: 50 }).pipe(
      switchMap((firstPage) => {
        const laterPages = Array.from(
          { length: Math.max(0, firstPage.totalPages - 1) },
          (_, index) => this.authors({ pageNumber: index + 2, pageSize: 50 }),
        );
        return laterPages.length
          ? forkJoin(laterPages).pipe(
              map((pages) => [...firstPage.items, ...pages.flatMap((page) => page.items)]),
            )
          : of(firstPage.items);
      }),
    );
  }

  categories(): Observable<ReadCategory[]> {
    return this.api.get<ReadCategory[]>('/categories');
  }

  authors(
    query: Record<string, string | number | undefined> = {},
  ): Observable<PageResult<ReadAuthor>> {
    return this.api.page<ReadAuthor>('/authors', query);
  }

  members(
    query: Record<string, string | number | undefined> = {},
  ): Observable<PageResult<ReadMember>> {
    return this.api.page<ReadMember>('/members', query);
  }

  loans(query: Record<string, string | number | undefined> = {}): Observable<PageResult<ReadLoan>> {
    return this.api.page<ReadLoan>('/loans', query);
  }

  createBook(payload: {
    title: string;
    totalCopies: number;
    categoryId: number;
    authorIds: number[];
  }): Observable<ReadBook> {
    return this.api.post<ReadBook>('/books', payload);
  }

  deleteBook(id: number): Observable<void> {
    return this.api.delete(`/books/${id}`);
  }

  updateBook(
    id: number,
    payload: { title: string; totalCopies: number; categoryId: number; authorIds: number[] },
  ): Observable<ReadBook> {
    return this.api.put<ReadBook>(`/books/${id}`, payload);
  }

  authorDetail(id: number) {
    return this.api.get<ReadAuthor & { books: { id: number; title: string }[] }>(`/authors/${id}`);
  }

  createAuthor(payload: { firstName: string; lastName: string; yearOfBirth: number | null }) {
    return this.api.post<ReadAuthor>(`/authors`, payload);
  }

  updateAuthor(
    id: number,
    payload: { firstName: string; lastName: string; yearOfBirth: number | null },
  ) {
    return this.api.put<ReadAuthor>(`/authors/${id}`, payload);
  }

  deleteAuthor(id: number): Observable<void> {
    return this.api.delete(`/authors/${id}`);
  }

  createCategory(payload: { name: string }) {
    return this.api.post<ReadCategory>('/categories', payload);
  }

  updateCategory(id: number, payload: { name: string }) {
    return this.api.put<ReadCategory>(`/categories/${id}`, payload);
  }

  deleteCategory(id: number): Observable<void> {
    return this.api.delete(`/categories/${id}`);
  }

  createLoan(payload: {
    bookId: number;
    memberId: number;
    loanDate: string;
    dueDate: string;
  }): Observable<ReadLoan> {
    return this.api.post<ReadLoan>('/loans', payload);
  }

  returnLoan(id: number): Observable<ReadLoan> {
    return this.api.patch<ReadLoan>(`/loans/${id}/return`);
  }

  deactivateMember(id: number): Observable<void> {
    return this.api.delete(`/members/${id}`);
  }

  restoreMember(id: number): Observable<void> {
    return this.api.patch<void>(`/members/${id}/restore`);
  }

  updateMember(
    id: number,
    payload: { firstName: string; lastName: string },
  ): Observable<ReadMember> {
    return this.api.put<ReadMember>(`/members/${id}`, payload);
  }

  registerLibrarian(payload: { email: string; password: string }): Observable<void> {
    return this.api.post<void>('/authentication/register-librarian', payload);
  }
}
