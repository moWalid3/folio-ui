import { Component, input } from '@angular/core';
import { ReadBook } from '../core/models/library.models';

@Component({
  selector: 'app-book-tile',
  template: `
    <article class="book-tile">
      <div class="book-art" [class]="'book-art ' + palette()">
        <span class="art-mark">{{ mark() }}</span>
        <span class="art-edition">FIELD NOTES · {{ book().id.toString().padStart(3, '0') }}</span>
        <span class="art-title">{{ book().title }}</span>
        <span class="art-author"
          >{{ book().authors[0]?.firstName }} {{ book().authors[0]?.lastName }}</span
        >
      </div>
      <div class="book-meta">
        <div class="book-copy">
          <span class="book-category">{{ book().categoryName }}</span>
          <h3>{{ book().title }}</h3>
          <p>
            {{
              book()
                .authors.map((author) => author.firstName + ' ' + author.lastName)
                .join(', ') || 'No authors listed'
            }}
          </p>
        </div>
        <div class="availability" [class.low-stock]="book().availableCopies < 2">
          <strong>{{ book().availableCopies }}</strong>
          <span>of {{ book().totalCopies }} available</span>
        </div>
      </div>
    </article>
  `,
})
export class BookTileComponent {
  readonly book = input.required<ReadBook>();
  readonly palette = input('cover-sage');
  readonly mark = input('F');
}
