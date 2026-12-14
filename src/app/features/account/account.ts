import { Component, inject, OnInit, signal } from '@angular/core';
import { apiErrorMessage } from '../../core/helpers/api-error';
import { ReadLoan, ReadMember } from '../../core/models';
import { DateOnlyPipe } from '../../core/pipes/date-only';
import { LoanStatusPipe } from '../../core/pipes/loan-status';
import { ApiService } from '../../core/services/api';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state';
import { InlineAlertComponent } from '../../shared/inline-alert/inline-alert';
import { PageHeadingComponent } from '../../shared/page-heading/page-heading';

@Component({
  selector: 'app-account',
  imports: [
    DateOnlyPipe,
    LoanStatusPipe,
    EmptyStateComponent,
    InlineAlertComponent,
    PageHeadingComponent,
  ],
  templateUrl: './account.html',
  styleUrl: './account.css',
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
        this.api.get<ReadLoan[]>(`/members/${profile.id}/loans`).subscribe({
          next: (loans) => this.loans.set(loans),
          error: (error: unknown) => this.error.set(apiErrorMessage(error)),
        });
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
