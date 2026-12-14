import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { LoanStatus, ReadBook, ReadLoan, ReadMember } from '../../core/models/library.models';
import { CatalogService } from '../../core/services/catalog.service';
import { apiErrorMessage } from '../../shared/api-error';
import { DateOnlyPipe } from '../../shared/date-only.pipe';
import { LoanStatusPipe } from '../../shared/loan-status.pipe';

@Component({
  selector: 'app-loans',
  imports: [FormsModule, ButtonModule, DateOnlyPipe, LoanStatusPipe],
  template: `
    <section class="page-content loans-page">
      <div class="catalog-heading">
        <div>
          <p class="eyebrow">A BOOK OUT IN THE WORLD</p>
          <h1>Circulation<span>.</span></h1>
          <p>Every story has a journey. Keep track of them here.</p>
        </div>
        <p-button
          label="New loan"
          icon="pi pi-plus"
          (onClick)="formOpen.update((value) => !value)"
        />
      </div>
      @if (error()) {
        <div class="inline-alert"><i class="pi pi-info-circle"></i>{{ error() }}</div>
      }
      @if (formOpen()) {
        <form class="create-panel loan-form" (ngSubmit)="createLoan()">
          <div class="create-panel-heading">
            <div>
              <p class="eyebrow">CHECK OUT A BOOK</p>
              <h2>Start a new journey</h2>
            </div>
            <button
              type="button"
              class="icon-button"
              aria-label="Close form"
              (click)="formOpen.set(false)"
            >
              <i class="pi pi-times"></i>
            </button>
          </div>
          <div class="book-form-grid">
            <label
              >Book<select name="bookId" [(ngModel)]="draft.bookId" required>
                <option [ngValue]="0" disabled>Choose an available book</option>
                @for (book of books(); track book.id) {
                  @if (book.availableCopies > 0) {
                    <option [ngValue]="book.id">
                      {{ book.title }} ({{ book.availableCopies }} available)
                    </option>
                  }
                }
              </select></label
            ><label
              >Member<select name="memberId" [(ngModel)]="draft.memberId" required>
                <option [ngValue]="0" disabled>Choose a member</option>
                @for (member of members(); track member.id) {
                  @if (member.isActive) {
                    <option [ngValue]="member.id">
                      {{ member.firstName }} {{ member.lastName }}
                    </option>
                  }
                }
              </select></label
            ><label
              >Loan date<input
                name="loanDate"
                [(ngModel)]="draft.loanDate"
                type="date"
                required /></label
            ><label
              >Due date<input
                name="dueDate"
                [(ngModel)]="draft.dueDate"
                type="date"
                [min]="draft.loanDate"
                required
            /></label>
          </div>
          <div class="form-actions">
            <p-button
              label="Confirm loan"
              icon="pi pi-check"
              type="submit"
              [disabled]="!draft.bookId || !draft.memberId || draft.dueDate <= draft.loanDate"
            /><button type="button" class="quiet-button" (click)="formOpen.set(false)">
              Cancel
            </button>
          </div>
        </form>
      }
      <div class="loan-summary">
        <div>
          <span class="summary-dot summary-active"></span
          ><strong>{{ count(LoanStatus.Active) }}</strong
          ><small>Active</small>
        </div>
        <div>
          <span class="summary-dot summary-overdue"></span
          ><strong>{{ count(LoanStatus.Overdue) }}</strong
          ><small>Overdue</small>
        </div>
        <div>
          <span class="summary-dot summary-returned"></span
          ><strong>{{ count(LoanStatus.Returned) }}</strong
          ><small>Returned</small>
        </div>
        <div class="loan-summary-caption">{{ totalCount() }} records in all</div>
      </div>
      <section class="surface-section table-section">
        <div class="table-heading">
          <div>
            <p class="eyebrow">THE LOAN REGISTER</p>
            <h2>Recent loans</h2>
          </div>
          <label class="filter-select"
            ><span>SHOW</span
            ><select [value]="filter()" (change)="setFilter($event)">
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Overdue">Overdue</option>
              <option value="Returned">Returned</option>
            </select></label
          >
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>BOOK & READER</th>
                <th>CHECKED OUT</th>
                <th>DUE DATE</th>
                <th>STATUS</th>
                <th><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              @for (loan of loans(); track loan.id) {
                <tr>
                  <td>
                    <div class="loan-book-cell">
                      <span class="loan-book-icon"><i class="pi pi-book"></i></span
                      ><span
                        ><strong>{{ loan.book.title }}</strong
                        ><small>{{ loan.member.firstName }} {{ loan.member.lastName }}</small></span
                      >
                    </div>
                  </td>
                  <td>{{ loan.loanDate | dateOnly }}</td>
                  <td>{{ loan.dueDate | dateOnly }}</td>
                  <td>
                    <span
                      class="status-pill"
                      [class.status-active]="loan.status === LoanStatus.Active"
                      [class.status-overdue]="loan.status === LoanStatus.Overdue"
                      [class.status-returned]="loan.status === LoanStatus.Returned"
                      ><i></i>{{ loan.status | loanStatus }}</span
                    >
                  </td>
                  <td>
                    @if (loan.status !== LoanStatus.Returned) {
                      <button class="return-button" (click)="returnLoan(loan)">
                        <i class="pi pi-replay"></i> Return
                      </button>
                    } @else {
                      <span class="returned-date">{{ loan.returnDate | dateOnly }}</span>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5">
                    <div class="empty-state table-empty">
                      <i class="pi pi-inbox"></i><strong>No loans to show</strong
                      ><span>New loans will appear here.</span>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="catalog-footer">
          <span>{{ totalCount() }} loan records</span>
          <div class="pager">
            <button
              class="icon-button"
              aria-label="Previous page"
              [disabled]="page() <= 1"
              (click)="changePage(page() - 1)"
            >
              <i class="pi pi-angle-left"></i></button
            ><span>Page {{ page() }} of {{ totalPages() || 1 }}</span
            ><button
              class="icon-button"
              aria-label="Next page"
              [disabled]="page() >= totalPages()"
              (click)="changePage(page() + 1)"
            >
              <i class="pi pi-angle-right"></i>
            </button>
          </div>
        </div>
      </section>
    </section>
  `,
})
export class LoansComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly loans = signal<ReadLoan[]>([]);
  readonly books = signal<ReadBook[]>([]);
  readonly members = signal<ReadMember[]>([]);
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
  setFilter(event: Event): void {
    this.filter.set((event.target as HTMLSelectElement).value);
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
