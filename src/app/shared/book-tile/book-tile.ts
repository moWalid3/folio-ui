import { Component, input } from '@angular/core';
import { ReadBook } from '../../core/models';

@Component({
  selector: 'app-book-tile',
  templateUrl: './book-tile.html',
  styleUrl: './book-tile.css',
})
export class BookTileComponent {
  readonly book = input.required<ReadBook>();
  readonly palette = input('cover-sage');
  readonly mark = input('F');
}
