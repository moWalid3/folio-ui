import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { PageResult, ReadAuthor, ReadBook, ReadCategory } from '../../core/models/library.models';
import { AuthService } from '../../core/services/auth.service';
import { CatalogService } from '../../core/services/catalog.service';
import { apiErrorMessage } from '../../shared/api-error';
import { BookTileComponent } from '../../shared/book-tile.component';

@Component({
  selector: 'app-catalog',
  imports: [FormsModule, ButtonModule, BookTileComponent],
  template: `
    <section class="page-content catalog-page">
      <div class="catalog-heading">
        <div>
          <p class="eyebrow">A WORLD BETWEEN COVERS</p>
          <h1>The collection<span>.</span></h1>
          <p>Find something that stays with you.</p>
        </div>
        @if (auth.isLibrarian()) {
          <p-button
            label="Add a book"
            icon="pi pi-plus"
            (onClick)="showForm.update((value) => !value)"
          />
        }
      </div>
      @if (error()) {
        <div class="inline-alert"><i class="pi pi-info-circle"></i>{{ error() }}</div>
      }
      @if (showForm()) {
        <form class="create-panel" (ngSubmit)="createBook()">
          <div class="create-panel-heading">
            <div>
              <p class="eyebrow">ADD TO THE SHELVES</p>
              <h2>A new arrival</h2>
            </div>
            <button
              type="button"
              class="icon-button"
              aria-label="Close form"
              (click)="showForm.set(false)"
            >
              <i class="pi pi-times"></i>
            </button>
          </div>
          <div class="book-form-grid">
            <label
              >Title<input
                name="title"
                [(ngModel)]="draft.title"
                required
                maxlength="200"
                placeholder="The name of the book" /></label
            ><label
              >Category<select name="categoryId" [(ngModel)]="draft.categoryId" required>
                <option [ngValue]="0" disabled>Choose a category</option>
                @for (category of categories(); track category.id) {
                  <option [ngValue]="category.id">{{ category.name }}</option>
                }
              </select></label
            ><label
              >Total copies<input
                name="totalCopies"
                [(ngModel)]="draft.totalCopies"
                type="number"
                min="0"
                required /></label
            ><label
              >Authors<select
                name="authorIds"
                [ngModel]="selectedAuthorIds()"
                (ngModelChange)="selectedAuthorIds.set($event)"
                multiple
                required
                aria-describedby="author-hint"
              >
                @for (author of authors(); track author.id) {
                  <option [ngValue]="author.id">
                    {{ author.firstName }} {{ author.lastName }}
                  </option>
                }</select
              ><small id="author-hint"
                >Select one or more authors. Hold Ctrl or Command to select multiple.</small
              ></label
            >
          </div>
          <div class="form-actions">
            <p-button
              label="Add to collection"
              icon="pi pi-check"
              type="submit"
              [disabled]="!draft.title.trim() || !draft.categoryId || !selectedAuthorIds().length"
            /><button type="button" class="quiet-button" (click)="showForm.set(false)">
              Cancel
            </button>
          </div>
        </form>
      }
      <div class="catalog-toolbar">
        <div class="search-field">
          <i class="pi pi-search"></i
          ><input
            aria-label="Search titles"
            placeholder="Search book titles…"
            [value]="search()"
            (input)="setSearch($event)"
            (keydown.enter)="applyFilters()"
          /><kbd>↵</kbd>
        </div>
        <label class="filter-select"
          ><span>GENRE</span
          ><select [value]="categoryId()" (change)="setCategory($event)">
            <option value="">All genres</option>
            @for (category of categories(); track category.id) {
              <option [value]="category.id">{{ category.name }}</option>
            }
          </select></label
        ><label class="filter-select author-filter"
          ><span>AUTHOR</span
          ><select [value]="authorId()" (change)="setAuthor($event)">
            <option value="">All authors</option>
            @for (author of authors(); track author.id) {
              <option [value]="author.id">{{ author.firstName }} {{ author.lastName }}</option>
            }
          </select></label
        ><button
          class="sort-button"
          (click)="toggleSort()"
          [attr.aria-label]="
            sortDirection() === 'Asc' ? 'Sort title descending' : 'Sort title ascending'
          "
        >
          <i class="pi pi-sort-alpha-down"></i> Title <i class="pi pi-angle-down"></i>
        </button>
      </div>
      <div class="results-line">
        <span>{{ totalCount() }} books to discover</span
        ><span class="results-note"><i class="pi pi-circle-fill"></i> Carefully catalogued</span>
      </div>
      <div class="book-grid">
        @for (book of books(); track book.id; let index = $index) {
          <app-book-tile [book]="book" [palette]="coverClass(index)" [mark]="markFor(index)" />
        }
        @if (!loading() && books().length === 0) {
          <div class="empty-state catalog-empty">
            <i class="pi pi-search"></i><strong>No books found</strong
            ><span>Try a different title or genre.</span
            ><button class="text-link" (click)="clearFilters()">Clear filters</button>
          </div>
        }
      </div>
      <div class="catalog-footer">
        <span
          >Showing <strong>{{ rangeStart() }}–{{ rangeEnd() }}</strong> of
          <strong>{{ totalCount() }}</strong></span
        >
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
  `,
})
export class CatalogComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly auth = inject(AuthService);
  readonly books = signal<ReadBook[]>([]);
  readonly categories = signal<ReadCategory[]>([]);
  readonly authors = signal<ReadAuthor[]>([]);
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
    this.catalog
      .categories()
      .subscribe({
        next: (value) => this.categories.set(value),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
    this.catalog.allAuthors().subscribe({ next: (value) => this.authors.set(value) });
    this.loadBooks();
  }

  setSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }
  setCategory(event: Event): void {
    this.categoryId.set((event.target as HTMLSelectElement).value);
    this.applyFilters();
  }
  setAuthor(event: Event): void {
    this.authorId.set((event.target as HTMLSelectElement).value);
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
