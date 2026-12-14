import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { apiErrorMessage } from '../../core/helpers/api-error';
import { LoanStatus, PageResult, ReadBook, ReadLoan, ReadMember } from '../../core/models';
import { DateOnlyPipe } from '../../core/pipes/date-only';
import { ApiService } from '../../core/services/api';
import { AuthService } from '../../core/services/auth';
import { CatalogService } from '../../core/services/catalog';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state';
import { InlineAlertComponent } from '../../shared/inline-alert/inline-alert';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, ButtonModule, DateOnlyPipe, EmptyStateComponent, InlineAlertComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  readonly LoanStatus = LoanStatus;
  readonly books = signal<PageResult<ReadBook> | null>(null);
  readonly allBooks = signal<ReadBook[] | null>(null);
  readonly loans = signal<PageResult<ReadLoan> | null>(null);
  readonly authorCount = signal<number | null>(null);
  readonly activeLoanCount = signal(0);
  readonly error = signal('');
  readonly activeLoans = computed(() =>
    this.auth.isAuthenticated() ? this.activeLoanCount() : '—',
  );
  readonly availableCopies = computed(
    () => this.allBooks()?.reduce((sum, book) => sum + book.availableCopies, 0) ?? '—',
  );
  readonly featuredBooks = computed(() => this.books()?.items.slice(0, 4) ?? []);
  readonly recentLoans = computed(() => this.loans()?.items.slice(0, 5) ?? []);

  ngOnInit(): void {
    this.catalog.books({ pageNumber: 1, pageSize: 12 }).subscribe({
      next: (result) => this.books.set(result),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
    this.catalog.allBooks().subscribe({
      next: (books) => this.allBooks.set(books),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
    this.catalog
      .authors({ pageNumber: 1, pageSize: 1 })
      .subscribe({ next: (result) => this.authorCount.set(result.totalCount) });
    if (this.auth.isLibrarian()) {
      this.catalog
        .loans({ pageNumber: 1, pageSize: 8, sortBy: 'LoanDate', sortDirection: 'Desc' })
        .subscribe({ next: (result) => this.loans.set(result) });
      this.catalog.loans({ pageNumber: 1, pageSize: 1, loanStatus: 'Active' }).subscribe({
        next: (result) => this.activeLoanCount.update((count) => count + result.totalCount),
      });
      this.catalog.loans({ pageNumber: 1, pageSize: 1, loanStatus: 'Overdue' }).subscribe({
        next: (result) => this.activeLoanCount.update((count) => count + result.totalCount),
      });
    } else if (this.auth.role() === 'Member') {
      this.api.get<ReadMember>('/members/me').subscribe({
        next: (member) =>
          this.api.get<ReadLoan[]>(`/members/${member.id}/loans`).subscribe({
            next: (loans) => {
              this.loans.set({
                items: loans,
                totalCount: loans.length,
                totalPages: 1,
                responseTimeMs: null,
              });
              this.activeLoanCount.set(
                loans.filter(
                  (loan) => loan.status === LoanStatus.Active || loan.status === LoanStatus.Overdue,
                ).length,
              );
            },
            error: (error: unknown) => this.error.set(apiErrorMessage(error)),
          }),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
    }
  }

  coverClass(index: number): string {
    return ['cover-sage', 'cover-rose', 'cover-ink', 'cover-ochre'][index % 4];
  }
}
