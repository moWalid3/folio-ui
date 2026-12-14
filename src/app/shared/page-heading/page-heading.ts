import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-heading',
  templateUrl: './page-heading.html',
  styleUrl: './page-heading.css',
})
export class PageHeadingComponent {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly caption = input.required<string>();
  readonly accent = input('.');
}