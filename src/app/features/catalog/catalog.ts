import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MultiSelectModule } from '@openng/optimus-ui/multiselect';
import { SelectModule } from '@openng/optimus-ui/select';
import { apiErrorMessage } from '../../core/helpers/api-error';
import { PageResult, ReadAuthor, ReadBook, ReadCategory } from '../../core/models';
import { AuthService } from '../../core/services/auth';
import { CatalogService } from '../../core/services/catalog';
import { BookTileComponent } from '../../shared/book-tile/book-tile';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state';
import { InlineAlertComponent } from '../../shared/inline-alert/inline-alert';
import { PageHeadingComponent } from '../../shared/page-heading/page-heading';
import { PaginationComponent } from '../../shared/pagination/pagination';

@Component({
  selector: 'app-catalog',
  imports: [
    FormsModule,
    ButtonModule,
    InputTextModule,
    MultiSelectModule,
    SelectModule,
    BookTileComponent,
    EmptyStateComponent,
    InlineAlertComponent,
    PageHeadingComponent,
    PaginationComponent,
  ],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class CatalogComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly auth = inject(AuthService);
  readonly books = signal<ReadBook[]>([]);
  readonly categories = signal<ReadCategory[]>([]);
  readonly authors = signal<ReadAuthor[]>([]);
  readonly authorOptions = computed(() =>
    this.authors().map((author) => ({
      ...author,
      displayName: `${author.firstName} ${author.lastName}`,
    })),
  );
  readonly selectedAuthorIds = signal<number[]>([]);
  readonly totalCount = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(1);
  readonly search = signal('');
  readonly categoryId = signal('');
  readonly authorId = signal('');
  readonly sortDirection = signal<'Asc' | 'Desc'>('Asc');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly showForm = signal(false);
  readonly pageSize = 12;
  readonly draft = { title: '', totalCopies: 1, categoryId: 0 };

  ngOnInit(): void {
    this.catalog.categories().subscribe({
      next: (value) => this.categories.set(value),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
    this.catalog.allAuthors().subscribe({ next: (value) => this.authors.set(value) });
    this.loadBooks();
  }

  setSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }
  setCategory(value: number | null): void {
    this.categoryId.set(value === null ? '' : String(value));
    this.applyFilters();
  }
  setAuthor(value: number | null): void {
    this.authorId.set(value === null ? '' : String(value));
    this.applyFilters();
  }
  applyFilters(): void {
    this.page.set(1);
    this.loadBooks();
  }
  clearFilters(): void {
    this.search.set('');
    this.categoryId.set('');
    this.authorId.set('');
    this.applyFilters();
  }
  toggleSort(): void {
    this.sortDirection.update((value) => (value === 'Asc' ? 'Desc' : 'Asc'));
    this.applyFilters();
  }
  changePage(page: number): void {
    this.page.set(page);
    this.loadBooks();
  }
  rangeStart(): number {
    return this.totalCount() ? (this.page() - 1) * this.pageSize + 1 : 0;
  }
  rangeEnd(): number {
    return Math.min(this.page() * this.pageSize, this.totalCount());
  }
  coverClass(index: number): string {
    return ['cover-sage', 'cover-rose', 'cover-ink', 'cover-ochre'][index % 4];
  }
  markFor(index: number): string {
    return ['F', 'N', 'A', 'W'][index % 4];
  }

  createBook(): void {
    this.catalog
      .createBook({
        title: this.draft.title.trim(),
        totalCopies: Number(this.draft.totalCopies),
        categoryId: Number(this.draft.categoryId),
        authorIds: this.selectedAuthorIds(),
      })
      .subscribe({
        next: () => {
          this.showForm.set(false);
          this.error.set('');
          this.draft.title = '';
          this.selectedAuthorIds.set([]);
          this.applyFilters();
        },
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }

  private loadBooks(): void {
    this.loading.set(true);
    this.catalog
      .books({
        pageNumber: this.page(),
        pageSize: this.pageSize,
        title: this.search().trim(),
        categoryId: this.categoryId() || undefined,
        authorId: this.authorId() || undefined,
        sortBy: 'Title',
        sortDirection: this.sortDirection(),
      })
      .subscribe({
        next: (result: PageResult<ReadBook>) => {
          this.books.set(result.items);
          this.totalCount.set(result.totalCount);
          this.totalPages.set(result.totalPages);
          this.loading.set(false);
          this.error.set('');
        },
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error));
          this.loading.set(false);
        },
      });
  }
}
