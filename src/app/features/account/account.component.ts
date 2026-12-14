import { Component, inject, OnInit, signal } from '@angular/core';
import { ReadLoan, ReadMember } from '../../core/models/library.models';
import { ApiService } from '../../core/services/api.service';
import { apiErrorMessage } from '../../shared/api-error';
import { DateOnlyPipe } from '../../shared/date-only.pipe';
import { LoanStatusPipe } from '../../shared/loan-status.pipe';

@Component({
  selector: 'app-account',
  imports: [DateOnlyPipe, LoanStatusPipe],
  template: `
    <section class="page-content account-page">
      <div class="catalog-heading">
        <div>
          <p class="eyebrow">A LITTLE SPACE JUST FOR YOU</p>
          <h1>My account<span>.</span></h1>
          <p>Your reading life, all in one place.</p>
        </div>
      </div>
      @if (error()) {
        <div class="inline-alert"><i class="pi pi-info-circle"></i>{{ error() }}</div>
      }
      @if (member(); as profile) {
        <section class="account-profile">
          <span class="account-avatar">{{ profile.firstName[0] }}{{ profile.lastName[0] }}</span>
          <div>
            <p class="eyebrow">MEMBER SINCE YOU JOINED</p>
            <h2>{{ profile.firstName }} {{ profile.lastName }}</h2>
            <span
              class="status-pill"
              [class.status-active]="profile.isActive"
              [class.status-returned]="!profile.isActive"
              ><i></i>{{ profile.isActive ? 'Active member' : 'Inactive member' }}</span
            >
          </div>
          <div class="account-id">
            <span>MEMBER ID</span><strong>#{{ profile.id.toString().padStart(5, '0') }}</strong>
          </div>
        </section>
      }
      <section class="surface-section table-section account-history">
        <div class="table-heading">
          <div>
            <p class="eyebrow">YOUR STORY SO FAR</p>
            <h2>Loan history</h2>
          </div>
          <span class="directory-summary">{{ loans().length }} records</span>
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>BOOK</th>
                <th>CHECKED OUT</th>
                <th>DUE DATE</th>
                <th>RETURNED</th>
                <th>STATUS</th>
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
                        ><small>Loan #{{ loan.id }}</small></span
                      >
                    </div>
                  </td>
                  <td>{{ loan.loanDate | dateOnly }}</td>
                  <td>{{ loan.dueDate | dateOnly }}</td>
                  <td>{{ loan.returnDate | dateOnly }}</td>
                  <td>
                    <span
                      class="status-pill"
                      [class.status-active]="loan.status === 0"
                      [class.status-overdue]="loan.status === 2"
                      [class.status-returned]="loan.status === 1"
                      ><i></i>{{ loan.status | loanStatus }}</span
                    >
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5">
                    <div class="empty-state table-empty">
                      <i class="pi pi-book"></i><strong>No books on your journey yet</strong
                      ><span>Your loan history will appear here.</span>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
      <p class="directory-note">
        <i class="pi pi-info-circle"></i> Need to borrow or return a book? Visit the library front
        desk.
      </p>
    </section>
  `,
})
export class AccountComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly member = signal<ReadMember | null>(null);
  readonly loans = signal<ReadLoan[]>([]);
  readonly error = signal('');

  ngOnInit(): void {
    this.api.get<ReadMember>('/members/me').subscribe({
      next: (profile) => {
        this.member.set(profile);
        this.api
          .get<ReadLoan[]>(`/members/${profile.id}/loans`)
          .subscribe({
            next: (loans) => this.loans.set(loans),
            error: (error: unknown) => this.error.set(apiErrorMessage(error)),
          });
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
