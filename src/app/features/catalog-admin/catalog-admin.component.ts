import { UpperCasePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReadAuthor, ReadBook, ReadCategory } from '../../core/models/library.models';
import { CatalogService } from '../../core/services/catalog.service';
import { apiErrorMessage } from '../../shared/api-error';

type DeskTab = 'books' | 'authors' | 'categories';
type FormMode = 'book' | 'author' | 'category';

@Component({
  selector: 'app-catalog-admin',
  imports: [FormsModule, UpperCasePipe],
  template: `
    <section class="page-content admin-catalog-page">
      <div class="catalog-heading">
        <div>
          <p class="eyebrow">A WELL-KEPT LIBRARY STARTS HERE</p>
          <h1>Catalog desk<span>.</span></h1>
          <p>Keep the shelves, stories, and people in good order.</p>
        </div>
      </div>
      @if (error()) {
        <div class="inline-alert"><i class="pi pi-info-circle"></i>{{ error() }}</div>
      }
      <div class="admin-tabs" role="tablist" aria-label="Catalog records">
        <button
          role="tab"
          [attr.aria-selected]="tab() === 'books'"
          [class.admin-tab-active]="tab() === 'books'"
          (click)="tab.set('books')"
        >
          <i class="pi pi-book"></i> Books <span>{{ bookCount() }}</span>
        </button>
        <button
          role="tab"
          [attr.aria-selected]="tab() === 'authors'"
          [class.admin-tab-active]="tab() === 'authors'"
          (click)="tab.set('authors')"
        >
          <i class="pi pi-pen-to-square"></i> Authors <span>{{ authors().length }}</span>
        </button>
        <button
          role="tab"
          [attr.aria-selected]="tab() === 'categories'"
          [class.admin-tab-active]="tab() === 'categories'"
          (click)="tab.set('categories')"
        >
          <i class="pi pi-bookmark"></i> Categories <span>{{ categories().length }}</span>
        </button>
      </div>
      @if (tab() === 'books') {
        <section class="surface-section table-section">
          <div class="table-heading">
            <div>
              <p class="eyebrow">BOOKS & INVENTORY</p>
              <h2>Manage books</h2>
            </div>
            <button class="admin-add-button" (click)="openBook()">
              <i class="pi pi-plus"></i> New book
            </button>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>TITLE</th>
                  <th>CATEGORY</th>
                  <th>AUTHORS</th>
                  <th>INVENTORY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                @for (book of books(); track book.id) {
                  <tr>
                    <td>
                      <strong class="admin-row-title">{{ book.title }}</strong>
                    </td>
                    <td>{{ book.categoryName }}</td>
                    <td>{{ authorNames(book) }}</td>
                    <td>{{ book.availableCopies }} / {{ book.totalCopies }}</td>
                    <td>
                      <button
                        class="admin-icon-action"
                        (click)="openBook(book)"
                        [attr.aria-label]="'Edit ' + book.title"
                        title="Edit book"
                      >
                        <i class="pi pi-pencil"></i></button
                      ><button
                        class="admin-icon-action admin-delete"
                        (click)="deleteBook(book)"
                        [attr.aria-label]="'Delete ' + book.title"
                        title="Delete book"
                      >
                        <i class="pi pi-trash"></i>
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5">
                      <div class="empty-state table-empty">
                        <i class="pi pi-book"></i><strong>No books to manage</strong
                        ><span>Catalog records will appear here.</span>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="catalog-footer">
            <span>{{ bookCount() }} books in the catalog</span>
            <div class="pager">
              <button
                class="icon-button"
                aria-label="Previous books page"
                [disabled]="booksPage() <= 1"
                (click)="changeBooksPage(booksPage() - 1)"
              >
                <i class="pi pi-angle-left"></i></button
              ><span>Page {{ booksPage() }} of {{ booksTotalPages() || 1 }}</span
              ><button
                class="icon-button"
                aria-label="Next books page"
                [disabled]="booksPage() >= booksTotalPages()"
                (click)="changeBooksPage(booksPage() + 1)"
              >
                <i class="pi pi-angle-right"></i>
              </button>
            </div>
          </div>
        </section>
      } @else if (tab() === 'authors') {
        <section class="surface-section table-section">
          <div class="table-heading">
            <div>
              <p class="eyebrow">WRITERS & CONTRIBUTORS</p>
              <h2>Manage authors</h2>
            </div>
            <button class="admin-add-button" (click)="openAuthor()">
              <i class="pi pi-plus"></i> New author
            </button>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>AUTHOR</th>
                  <th>YEAR OF BIRTH</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                @for (author of authors(); track author.id) {
                  <tr>
                    <td>
                      <strong class="admin-row-title"
                        >{{ author.firstName }} {{ author.lastName }}</strong
                      >
                    </td>
                    <td>{{ author.yearOfBirth ?? '—' }}</td>
                    <td>
                      <button
                        class="admin-icon-action"
                        (click)="openAuthor(author)"
                        [attr.aria-label]="'Edit ' + author.firstName + ' ' + author.lastName"
                        title="Edit author"
                      >
                        <i class="pi pi-pencil"></i></button
                      ><button
                        class="admin-icon-action admin-delete"
                        (click)="deleteAuthor(author)"
                        [attr.aria-label]="'Delete ' + author.firstName + ' ' + author.lastName"
                        title="Delete author"
                      >
                        <i class="pi pi-trash"></i>
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="3">
                      <div class="empty-state table-empty">
                        <i class="pi pi-pen-to-square"></i><strong>No authors to manage</strong
                        ><span>Author records will appear here.</span>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      } @else {
        <section class="surface-section table-section">
          <div class="table-heading">
            <div>
              <p class="eyebrow">A HOME FOR EVERY STORY</p>
              <h2>Manage categories</h2>
            </div>
            <button class="admin-add-button" (click)="openCategory()">
              <i class="pi pi-plus"></i> New category
            </button>
          </div>
          <div class="category-admin-grid">
            @for (category of categories(); track category.id) {
              <article class="category-admin-item">
                <span class="category-admin-mark"><i class="pi pi-bookmark"></i></span>
                <div>
                  <strong>{{ category.name }}</strong
                  ><small>Category #{{ category.id }}</small>
                </div>
                <button
                  class="admin-icon-action"
                  (click)="openCategory(category)"
                  [attr.aria-label]="'Edit ' + category.name"
                >
                  <i class="pi pi-pencil"></i></button
                ><button
                  class="admin-icon-action admin-delete"
                  (click)="deleteCategory(category)"
                  [attr.aria-label]="'Delete ' + category.name"
                >
                  <i class="pi pi-trash"></i>
                </button>
              </article>
            } @empty {
              <div class="empty-state">
                <i class="pi pi-bookmark"></i><strong>No categories to manage</strong
                ><span>Category records will appear here.</span>
              </div>
            }
          </div>
        </section>
      }
      @if (formMode()) {
        <div class="form-backdrop" (click)="closeForm()" (keydown.escape)="closeForm()">
          <form
            class="admin-form-dialog"
            (click)="$event.stopPropagation()"
            (ngSubmit)="saveRecord()"
          >
            <div class="create-panel-heading">
              <div>
                <p class="eyebrow">{{ formMode() | uppercase }} RECORD</p>
                <h2>{{ editingId() ? 'Edit record' : 'Add to the catalog' }}</h2>
              </div>
              <button
                type="button"
                class="icon-button"
                aria-label="Close form"
                (click)="closeForm()"
              >
                <i class="pi pi-times"></i>
              </button>
            </div>
            @if (formMode() === 'book') {
              <div class="book-form-grid">
                <label
                  >Title<input
                    name="title"
                    [(ngModel)]="bookDraft.title"
                    required
                    maxlength="200" /></label
                ><label
                  >Total copies<input
                    name="copies"
                    [(ngModel)]="bookDraft.totalCopies"
                    type="number"
                    min="0"
                    required /></label
                ><label
                  >Category<select name="categoryId" [(ngModel)]="bookDraft.categoryId" required>
                    <option [ngValue]="0" disabled>Choose a category</option>
                    @for (category of categories(); track category.id) {
                      <option [ngValue]="category.id">{{ category.name }}</option>
                    }
                  </select></label
                ><label
                  >Authors<select
                    name="authorIds"
                    [(ngModel)]="bookDraft.authorIds"
                    multiple
                    required
                  >
                    @for (author of authors(); track author.id) {
                      <option [ngValue]="author.id">
                        {{ author.firstName }} {{ author.lastName }}
                      </option>
                    }
                  </select></label
                >
              </div>
            }
            @if (formMode() === 'author') {
              <div class="book-form-grid">
                <label
                  >First name<input
                    name="firstName"
                    [(ngModel)]="authorDraft.firstName"
                    required
                    maxlength="50" /></label
                ><label
                  >Last name<input
                    name="lastName"
                    [(ngModel)]="authorDraft.lastName"
                    required
                    maxlength="50" /></label
                ><label
                  >Year of birth<input
                    name="yearOfBirth"
                    [(ngModel)]="authorDraft.yearOfBirth"
                    type="number"
                    min="-2000"
                    [max]="currentYear"
                    placeholder="Optional"
                /></label>
              </div>
            }
            @if (formMode() === 'category') {
              <div class="book-form-grid">
                <label
                  >Category name<input
                    name="name"
                    [(ngModel)]="categoryDraft.name"
                    required
                    maxlength="50"
                /></label>
              </div>
            }
            <div class="form-actions">
              <button class="admin-add-button" type="submit">
                <i class="pi pi-check"></i> Save record</button
              ><button class="quiet-button" type="button" (click)="closeForm()">Cancel</button>
            </div>
          </form>
        </div>
      }
    </section>
  `,
})
export class CatalogAdminComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly tab = signal<DeskTab>('books');
  readonly books = signal<ReadBook[]>([]);
  readonly bookCount = signal(0);
  readonly booksPage = signal(1);
  readonly booksTotalPages = signal(0);
  readonly authors = signal<ReadAuthor[]>([]);
  readonly categories = signal<ReadCategory[]>([]);
  readonly error = signal('');
  readonly formMode = signal<FormMode | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly currentYear = new Date().getFullYear();
  readonly bookDraft = { title: '', totalCopies: 1, categoryId: 0, authorIds: [] as number[] };
  readonly authorDraft = { firstName: '', lastName: '', yearOfBirth: null as number | null };
  readonly categoryDraft = { name: '' };

  ngOnInit(): void {
    this.loadBooks();
    this.loadAuthors();
    this.loadCategories();
  }
  authorNames(book: ReadBook): string {
    return book.authors.map((author) => `${author.firstName} ${author.lastName}`).join(', ');
  }

  openBook(book?: ReadBook): void {
    this.editingId.set(book?.id ?? null);
    this.bookDraft.title = book?.title ?? '';
    this.bookDraft.totalCopies = book?.totalCopies ?? 1;
    this.bookDraft.categoryId = book?.categoryId ?? 0;
    this.bookDraft.authorIds = book?.authors.map((author) => author.id) ?? [];
    this.formMode.set('book');
  }

  openAuthor(author?: ReadAuthor): void {
    this.editingId.set(author?.id ?? null);
    this.authorDraft.firstName = author?.firstName ?? '';
    this.authorDraft.lastName = author?.lastName ?? '';
    this.authorDraft.yearOfBirth = author?.yearOfBirth ?? null;
    this.formMode.set('author');
  }

  openCategory(category?: ReadCategory): void {
    this.editingId.set(category?.id ?? null);
    this.categoryDraft.name = category?.name ?? '';
    this.formMode.set('category');
  }
  closeForm(): void {
    this.formMode.set(null);
  }

  saveRecord(): void {
    const id = this.editingId();
    const mode = this.formMode();
    if (mode === 'book') {
      const request = id
        ? this.catalog.updateBook(id, this.bookDraft)
        : this.catalog.createBook(this.bookDraft);
      request.subscribe({
        next: () => {
          this.closeForm();
          this.loadBooks();
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
    } else if (mode === 'author') {
      const payload = {
        ...this.authorDraft,
        yearOfBirth:
          this.authorDraft.yearOfBirth === null ? null : Number(this.authorDraft.yearOfBirth),
      };
      const request = id
        ? this.catalog.updateAuthor(id, payload)
        : this.catalog.createAuthor(payload);
      request.subscribe({
        next: () => {
          this.closeForm();
          this.loadAuthors();
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
    } else if (mode === 'category') {
      const payload = { name: this.categoryDraft.name.trim() };
      const request = id
        ? this.catalog.updateCategory(id, payload)
        : this.catalog.createCategory(payload);
      request.subscribe({
        next: () => {
          this.closeForm();
          this.loadCategories();
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
    }
  }

  deleteBook(book: ReadBook): void {
    if (
      confirm(`Permanently delete “${book.title}”? Books with any loan history can’t be deleted.`)
    )
      this.catalog
        .deleteBook(book.id)
        .subscribe({
          next: () => this.loadBooks(),
          error: (error: unknown) => this.error.set(apiErrorMessage(error)),
        });
  }
  deleteAuthor(author: ReadAuthor): void {
    if (
      confirm(
        `Delete ${author.firstName} ${author.lastName}? Authors assigned to books can’t be deleted.`,
      )
    )
      this.catalog
        .deleteAuthor(author.id)
        .subscribe({
          next: () => this.loadAuthors(),
          error: (error: unknown) => this.error.set(apiErrorMessage(error)),
        });
  }
  deleteCategory(category: ReadCategory): void {
    if (confirm(`Delete “${category.name}”? Categories used by books can’t be deleted.`))
      this.catalog
        .deleteCategory(category.id)
        .subscribe({
          next: () => this.loadCategories(),
          error: (error: unknown) => this.error.set(apiErrorMessage(error)),
        });
  }

  changeBooksPage(page: number): void {
    this.booksPage.set(page);
    this.loadBooks();
  }
  private loadBooks(): void {
    this.catalog.books({ pageNumber: this.booksPage(), pageSize: 10 }).subscribe({
      next: (result) => {
        this.books.set(result.items);
        this.bookCount.set(result.totalCount);
        this.booksTotalPages.set(result.totalPages);
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
  private loadAuthors(): void {
    this.catalog
      .allAuthors()
      .subscribe({
        next: (authors) => this.authors.set(authors),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }
  private loadCategories(): void {
    this.catalog
      .categories()
      .subscribe({
        next: (result) => this.categories.set(result),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }
}
