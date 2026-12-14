import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReadMember } from '../../core/models/library.models';
import { CatalogService } from '../../core/services/catalog.service';
import { apiErrorMessage } from '../../shared/api-error';

@Component({
  selector: 'app-members',
  imports: [FormsModule],
  template: `
    <section class="page-content members-page">
      <div class="catalog-heading">
        <div>
          <p class="eyebrow">THE PEOPLE WHO MAKE A LIBRARY</p>
          <h1>Our readers<span>.</span></h1>
          <p>A good story is even better when it finds the right person.</p>
        </div>
        <button class="admin-add-button" (click)="inviteOpen.update((value) => !value)">
          <i [class]="inviteOpen() ? 'pi pi-times' : 'pi pi-user-plus'"></i
          >{{ inviteOpen() ? 'Close invite' : 'Invite librarian' }}
        </button>
      </div>
      @if (error()) {
        <div class="inline-alert"><i class="pi pi-info-circle"></i>{{ error() }}</div>
      }
      @if (inviteOpen()) {
        <form class="create-panel" (ngSubmit)="inviteLibrarian()">
          <div class="create-panel-heading">
            <div>
              <p class="eyebrow">STAFF ACCESS</p>
              <h2>Invite a librarian</h2>
            </div>
          </div>
          <div class="book-form-grid">
            <label
              >Email address<input
                name="inviteEmail"
                [(ngModel)]="inviteEmail"
                type="email"
                maxlength="300"
                required
                placeholder="colleague@library.org" /></label
            ><label
              >Temporary password<input
                name="invitePassword"
                [(ngModel)]="invitePassword"
                type="password"
                required
                minlength="6"
                placeholder="Use a strong password"
            /></label>
          </div>
          <p class="password-hint">
            <i class="pi pi-info-circle"></i> Include uppercase and lowercase letters, a number, and
            a symbol.
          </p>
          <div class="form-actions">
            <button
              class="admin-add-button"
              type="submit"
              [disabled]="!inviteEmail || !passwordValid()"
            >
              <i class="pi pi-user-plus"></i> Create account
            </button>
          </div>
        </form>
      }
      <div class="member-toolbar-note">
        <span class="results-note"
          ><i class="pi pi-circle-fill"></i> Active and inactive accounts</span
        ><span class="results-note"
          ><i class="pi pi-list"></i> {{ totalCount() }} reader accounts</span
        >
      </div>
      <section class="surface-section table-section">
        <div class="table-heading">
          <div>
            <p class="eyebrow">MEMBER DIRECTORY</p>
            <h2>Readers</h2>
          </div>
          <span class="directory-summary">{{ filteredMembers().length }} shown</span>
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>READER</th>
                <th>MEMBER ID</th>
                <th>ACCOUNT</th>
                <th><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              @for (member of filteredMembers(); track member.id) {
                <tr>
                  <td>
                    <div class="member-cell">
                      <span
                        class="member-avatar"
                        [class]="'member-avatar avatar-' + (member.id % 5)"
                        >{{ member.firstName[0] }}{{ member.lastName[0] }}</span
                      ><span
                        ><strong>{{ member.firstName }} {{ member.lastName }}</strong
                        ><small>Library member</small></span
                      >
                    </div>
                  </td>
                  <td>
                    <span class="member-id">#{{ member.id.toString().padStart(5, '0') }}</span>
                  </td>
                  <td>
                    <span
                      class="status-pill"
                      [class.status-active]="member.isActive"
                      [class.status-returned]="!member.isActive"
                      ><i></i>{{ member.isActive ? 'Active' : 'Inactive' }}</span
                    >
                  </td>
                  <td>
                    <button class="member-action restore-action" (click)="editMember(member)">
                      <i class="pi pi-pencil"></i> Edit</button
                    ><button
                      class="member-action"
                      [class.restore-action]="!member.isActive"
                      (click)="toggleMember(member)"
                    >
                      <i [class]="member.isActive ? 'pi pi-user-minus' : 'pi pi-user-plus'"></i
                      >{{ member.isActive ? 'Deactivate' : 'Restore' }}
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4">
                    <div class="empty-state table-empty">
                      <i class="pi pi-users"></i><strong>No readers found</strong
                      ><span>Try searching another name.</span>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="catalog-footer">
          <span>{{ totalCount() }} reader accounts</span>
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
      <p class="directory-note">
        <i class="pi pi-shield"></i> Deactivation is reversible. Members with unreturned loans can’t
        be deactivated.
      </p>
      @if (editingMember()) {
        <div
          class="form-backdrop"
          (click)="editingMember.set(null)"
          (keydown.escape)="editingMember.set(null)"
        >
          <form
            class="admin-form-dialog"
            (click)="$event.stopPropagation()"
            (ngSubmit)="saveMember()"
          >
            <div class="create-panel-heading">
              <div>
                <p class="eyebrow">MEMBER #{{ editingMember()!.id }}</p>
                <h2>Update reader name</h2>
              </div>
              <button
                type="button"
                class="icon-button"
                aria-label="Close form"
                (click)="editingMember.set(null)"
              >
                <i class="pi pi-times"></i>
              </button>
            </div>
            <div class="book-form-grid">
              <label
                >First name<input
                  name="firstName"
                  [(ngModel)]="memberDraft.firstName"
                  maxlength="50"
                  required /></label
              ><label
                >Last name<input
                  name="lastName"
                  [(ngModel)]="memberDraft.lastName"
                  maxlength="50"
                  required
              /></label>
            </div>
            <div class="form-actions">
              <button class="admin-add-button" type="submit">
                <i class="pi pi-check"></i> Save changes</button
              ><button type="button" class="quiet-button" (click)="editingMember.set(null)">
                Cancel
              </button>
            </div>
          </form>
        </div>
      }
    </section>
  `,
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
