import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { SelectModule } from '@openng/optimus-ui/select';
import { apiErrorMessage } from '../../core/helpers/api-error';
import { LoanStatus, ReadBook, ReadLoan, ReadMember } from '../../core/models';
import { DateOnlyPipe } from '../../core/pipes/date-only';
import { LoanStatusPipe } from '../../core/pipes/loan-status';
import { CatalogService } from '../../core/services/catalog';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state';
import { InlineAlertComponent } from '../../shared/inline-alert/inline-alert';
import { PageHeadingComponent } from '../../shared/page-heading/page-heading';
import { PaginationComponent } from '../../shared/pagination/pagination';

@Component({
  selector: 'app-loans',
  imports: [
    FormsModule,
    ButtonModule,
    SelectModule,
    DateOnlyPipe,
    LoanStatusPipe,
    EmptyStateComponent,
    InlineAlertComponent,
    PageHeadingComponent,
    PaginationComponent,
  ],
  templateUrl: './loans.html',
  styleUrl: './loans.css',
})
export class LoansComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly loans = signal<ReadLoan[]>([]);
  readonly books = signal<ReadBook[]>([]);
  readonly members = signal<ReadMember[]>([]);
  readonly availableBookOptions = computed(() =>
    this.books()
      .filter((book) => book.availableCopies > 0)
      .map((book) => ({
        ...book,
        displayTitle: `${book.title} (${book.availableCopies} available)`,
      })),
  );
  readonly activeMemberOptions = computed(() =>
    this.members()
      .filter((member) => member.isActive)
      .map((member) => ({
        ...member,
        displayName: `${member.firstName} ${member.lastName}`,
      })),
  );
  readonly statusOptions = ['Active', 'Overdue', 'Returned'];
  readonly totalCount = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(1);
  readonly filter = signal('');
  readonly formOpen = signal(false);
  readonly error = signal('');
  readonly LoanStatus = LoanStatus;
  readonly statusTotals = signal<Record<LoanStatus, number>>({
    [LoanStatus.Active]: 0,
    [LoanStatus.Returned]: 0,
    [LoanStatus.Overdue]: 0,
  });
  readonly draft = { bookId: 0, memberId: 0, loanDate: this.today(), dueDate: this.addDays(14) };

  ngOnInit(): void {
    this.loadLoans();
    this.loadStatusTotals();
    this.catalog
      .books({ pageNumber: 1, pageSize: 50 })
      .subscribe({ next: (result) => this.books.set(result.items) });
    this.catalog
      .members({ pageNumber: 1, pageSize: 50 })
      .subscribe({ next: (result) => this.members.set(result.items) });
  }

  count(status: LoanStatus): number {
    return this.statusTotals()[status];
  }
  setFilter(value: string | null): void {
    this.filter.set(value ?? '');
    this.page.set(1);
    this.loadLoans();
  }
  changePage(page: number): void {
    this.page.set(page);
    this.loadLoans();
  }

  createLoan(): void {
    this.catalog
      .createLoan({
        bookId: Number(this.draft.bookId),
        memberId: Number(this.draft.memberId),
        loanDate: this.draft.loanDate,
        dueDate: this.draft.dueDate,
      })
      .subscribe({
        next: () => {
          this.formOpen.set(false);
          this.error.set('');
          this.loadLoans();
          this.loadStatusTotals();
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }

  returnLoan(loan: ReadLoan): void {
    this.catalog.returnLoan(loan.id).subscribe({
      next: () => {
        this.loadLoans();
        this.loadStatusTotals();
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private loadLoans(): void {
    this.catalog
      .loans({
        pageNumber: this.page(),
        pageSize: 10,
        loanStatus: this.filter() || undefined,
        sortBy: 'LoanDate',
        sortDirection: 'Desc',
      })
      .subscribe({
        next: (result) => {
          this.loans.set(result.items);
          this.totalCount.set(result.totalCount);
          this.totalPages.set(result.totalPages);
          this.error.set('');
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }

  private loadStatusTotals(): void {
    ([LoanStatus.Active, LoanStatus.Overdue, LoanStatus.Returned] as const).forEach((status) => {
      this.catalog.loans({ pageNumber: 1, pageSize: 1, loanStatus: LoanStatus[status] }).subscribe({
        next: (result) =>
          this.statusTotals.update((totals) => ({ ...totals, [status]: result.totalCount })),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
    });
  }

  private today(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private addDays(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
