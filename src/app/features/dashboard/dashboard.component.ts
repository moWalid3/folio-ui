import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import {
  LoanStatus,
  PageResult,
  ReadBook,
  ReadLoan,
  ReadMember,
} from '../../core/models/library.models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { CatalogService } from '../../core/services/catalog.service';
import { apiErrorMessage } from '../../shared/api-error';
import { DateOnlyPipe } from '../../shared/date-only.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, ButtonModule, DateOnlyPipe],
  template: `
    <section class="page-content dashboard-page">
      <div class="welcome-row">
        <div>
          <p class="eyebrow">YOUR LIBRARY, IN GOOD ORDER</p>
          <h1>A good day to get<br /><em>lost in a book.</em></h1>
          <p class="welcome-subtitle">
            A little overview of what’s happening between these shelves.
          </p>
        </div>
        <div class="welcome-illustration" aria-hidden="true">
          <div class="sun-shape"></div>
          <div class="shelf-line"></div>
          <div class="shelf-books">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <i class="pi pi-book-open"></i>
        </div>
      </div>
      @if (error()) {
        <div class="inline-alert"><i class="pi pi-info-circle"></i>{{ error() }}</div>
      }
      <div class="stats-grid">
        <article class="stat-card stat-card-primary">
          <div class="stat-top"><span>BOOKS IN THE COLLECTION</span><i class="pi pi-book"></i></div>
          <strong>{{ books()?.totalCount ?? '—' }}</strong>
          <div class="stat-foot">
            <span class="stat-dot"></span> Across every genre
            <a routerLink="/catalog">Browse collection <i class="pi pi-arrow-up-right"></i></a>
          </div>
          <div class="stat-watermark pi pi-book"></div>
        </article>
        <article class="stat-card">
          <div class="stat-top">
            <span>ON LOAN RIGHT NOW</span><i class="pi pi-arrow-right-arrow-left"></i>
          </div>
          <strong>{{ activeLoans() }}</strong>
          <div class="stat-foot">
            <span class="status-pill status-active"><i></i> In circulation</span>
            @if (auth.isLibrarian()) {
              <a routerLink="/loans">Manage loans <i class="pi pi-arrow-up-right"></i></a>
            }
          </div>
        </article>
        <article class="stat-card">
          <div class="stat-top"><span>AVAILABLE TO BORROW</span><i class="pi pi-sparkles"></i></div>
          <strong>{{ availableCopies() }}</strong>
          <div class="stat-foot">
            <span class="stat-dot stat-dot-green"></span> Ready for a new chapter
            <a routerLink="/catalog">Find a book <i class="pi pi-arrow-up-right"></i></a>
          </div>
        </article>
        <article class="stat-card">
          <div class="stat-top">
            <span>AUTHORS ON OUR SHELVES</span><i class="pi pi-pen-to-square"></i>
          </div>
          <strong>{{ authorCount() ?? '—' }}</strong>
          <div class="stat-foot">
            <span class="stat-dot stat-dot-gold"></span> Many worlds to explore
          </div>
        </article>
      </div>
      <div class="dashboard-columns">
        <section class="surface-section recent-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">THE COLLECTION</p>
              <h2>On the shelves</h2>
            </div>
            <a class="text-link" routerLink="/catalog"
              >Explore all <i class="pi pi-arrow-right"></i
            ></a>
          </div>
          <div class="favorite-grid">
            @for (book of featuredBooks(); track book.id; let index = $index) {
              <a class="favorite-book" routerLink="/catalog"
                ><div class="mini-cover" [class]="'mini-cover ' + coverClass(index)">
                  <span>{{ book.categoryName }}</span
                  ><strong>{{ book.title }}</strong
                  ><i class="pi pi-book"></i>
                </div>
                <span class="favorite-title">{{ book.title }}</span
                ><small>{{ book.authors[0]?.firstName }} {{ book.authors[0]?.lastName }}</small></a
              >
            } @empty {
              <div class="empty-state">
                <i class="pi pi-book"></i><strong>Your shelves are waiting</strong
                ><span>Connect to the library API to see the collection.</span>
              </div>
            }
          </div>
        </section>
        <section class="surface-section activity-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">FRESH FROM THE DESK</p>
              <h2>Recent activity</h2>
            </div>
            @if (auth.isLibrarian()) {
              <a class="text-link" routerLink="/loans" aria-label="View all loans"
                ><i class="pi pi-arrow-up-right"></i
              ></a>
            }
          </div>
          <div class="activity-list">
            @for (loan of recentLoans(); track loan.id) {
              <article class="activity-item">
                <span class="activity-avatar" [class]="'activity-avatar avatar-' + (loan.id % 4)"
                  >{{ loan.member.firstName[0] }}{{ loan.member.lastName[0] }}</span
                >
                <div class="activity-copy">
                  <strong>{{ loan.member.firstName }} {{ loan.member.lastName }}</strong
                  ><span
                    >{{ loan.status === LoanStatus.Returned ? 'Returned' : 'Borrowed' }}
                    <b>{{ loan.book.title }}</b></span
                  >
                </div>
                <span class="activity-date">{{
                  loan.returnDate ?? loan.loanDate | dateOnly: { month: 'short', day: 'numeric' }
                }}</span>
              </article>
            } @empty {
              <div class="empty-state empty-activity">
                <i class="pi pi-inbox"></i><strong>No recent circulation</strong
                ><span>New loans and returns will appear here.</span>
              </div>
            }
          </div>
          <div class="activity-footer">
            <i class="pi pi-clock"></i> Today at the front desk <span>DEC 13</span>
          </div>
        </section>
      </div>
      @if (!auth.isLibrarian()) {
        <section class="member-note">
          <span class="member-note-icon"><i class="pi pi-heart"></i></span>
          <div>
            <strong>Here for a book?</strong
            ><span
              >Browse the collection and ask a librarian at the front desk to check out your next
              read.</span
            >
          </div>
          <a routerLink="/catalog">Find your next read <i class="pi pi-arrow-right"></i></a>
        </section>
      }
    </section>
  `,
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
    this.catalog
      .books({ pageNumber: 1, pageSize: 12 })
      .subscribe({
        next: (result) => this.books.set(result),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
    this.catalog
      .allBooks()
      .subscribe({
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
      this.catalog
        .loans({ pageNumber: 1, pageSize: 1, loanStatus: 'Active' })
        .subscribe({
          next: (result) => this.activeLoanCount.update((count) => count + result.totalCount),
        });
      this.catalog
        .loans({ pageNumber: 1, pageSize: 1, loanStatus: 'Overdue' })
        .subscribe({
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
