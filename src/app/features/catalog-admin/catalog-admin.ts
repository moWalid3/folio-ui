import { UpperCasePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MultiSelectModule } from '@openng/optimus-ui/multiselect';
import { SelectModule } from '@openng/optimus-ui/select';
import { apiErrorMessage } from '../../core/helpers/api-error';
import { ReadAuthor, ReadBook, ReadCategory } from '../../core/models';
import { CatalogService } from '../../core/services/catalog';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state';
import { InlineAlertComponent } from '../../shared/inline-alert/inline-alert';
import { PageHeadingComponent } from '../../shared/page-heading/page-heading';
import { PaginationComponent } from '../../shared/pagination/pagination';

type DeskTab = 'books' | 'authors' | 'categories';
type FormMode = 'book' | 'author' | 'category';

@Component({
  selector: 'app-catalog-admin',
  imports: [
    FormsModule,
    ButtonModule,
    InputTextModule,
    MultiSelectModule,
    SelectModule,
    UpperCasePipe,
    EmptyStateComponent,
    InlineAlertComponent,
    PageHeadingComponent,
    PaginationComponent,
  ],
  templateUrl: './catalog-admin.html',
  styleUrl: './catalog-admin.css',
})
export class CatalogAdminComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly tab = signal<DeskTab>('books');
  readonly books = signal<ReadBook[]>([]);
  readonly bookCount = signal(0);
  readonly booksPage = signal(1);
  readonly booksTotalPages = signal(0);
  readonly authors = signal<ReadAuthor[]>([]);
  readonly authorOptions = computed(() =>
    this.authors().map((author) => ({
      ...author,
      displayName: `${author.firstName} ${author.lastName}`,
    })),
  );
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
      this.catalog.deleteBook(book.id).subscribe({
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
      this.catalog.deleteAuthor(author.id).subscribe({
        next: () => this.loadAuthors(),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }
  deleteCategory(category: ReadCategory): void {
    if (confirm(`Delete “${category.name}”? Categories used by books can’t be deleted.`))
      this.catalog.deleteCategory(category.id).subscribe({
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
    this.catalog.allAuthors().subscribe({
      next: (authors) => this.authors.set(authors),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
  private loadCategories(): void {
    this.catalog.categories().subscribe({
      next: (result) => this.categories.set(result),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
