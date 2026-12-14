import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { apiErrorMessage } from '../../core/helpers/api-error';
import { ReadMember } from '../../core/models';
import { CatalogService } from '../../core/services/catalog';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state';
import { InlineAlertComponent } from '../../shared/inline-alert/inline-alert';
import { PageHeadingComponent } from '../../shared/page-heading/page-heading';
import { PaginationComponent } from '../../shared/pagination/pagination';

@Component({
  selector: 'app-members',
  imports: [
    FormsModule,
    ButtonModule,
    InputTextModule,
    EmptyStateComponent,
    InlineAlertComponent,
    PageHeadingComponent,
    PaginationComponent,
  ],
  templateUrl: './members.html',
  styleUrl: './members.css',
})
export class MembersComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly members = signal<ReadMember[]>([]);
  readonly totalCount = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(1);
  readonly error = signal('');
  readonly inviteOpen = signal(false);
  readonly editingMember = signal<ReadMember | null>(null);
  readonly memberDraft = { firstName: '', lastName: '' };
  inviteEmail = '';
  invitePassword = '';

  ngOnInit(): void {
    this.loadMembers();
  }
  changePage(page: number): void {
    this.page.set(page);
    this.loadMembers();
  }
  filteredMembers(): ReadMember[] {
    return this.members();
  }

  toggleMember(member: ReadMember): void {
    if (
      member.isActive &&
      !confirm(
        `Deactivate ${member.firstName} ${member.lastName}? Members with unreturned loans can’t be deactivated.`,
      )
    )
      return;
    const request = member.isActive
      ? this.catalog.deactivateMember(member.id)
      : this.catalog.restoreMember(member.id);
    request.subscribe({
      next: () => {
        this.error.set('');
        this.loadMembers();
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  editMember(member: ReadMember): void {
    this.memberDraft.firstName = member.firstName;
    this.memberDraft.lastName = member.lastName;
    this.editingMember.set(member);
  }

  saveMember(): void {
    const member = this.editingMember();
    if (!member) return;
    this.catalog
      .updateMember(member.id, {
        firstName: this.memberDraft.firstName.trim(),
        lastName: this.memberDraft.lastName.trim(),
      })
      .subscribe({
        next: () => {
          this.editingMember.set(null);
          this.loadMembers();
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }

  passwordValid(): boolean {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{6,}$/.test(this.invitePassword);
  }

  inviteLibrarian(): void {
    this.catalog
      .registerLibrarian({ email: this.inviteEmail.trim(), password: this.invitePassword })
      .subscribe({
        next: () => {
          this.inviteOpen.set(false);
          this.error.set('');
          this.inviteEmail = '';
          this.invitePassword = '';
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }

  loadMembers(): void {
    this.catalog.members({ pageNumber: this.page(), pageSize: 10 }).subscribe({
      next: (result) => {
        this.members.set(result.items);
        this.totalCount.set(result.totalCount);
        this.totalPages.set(result.totalPages);
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
