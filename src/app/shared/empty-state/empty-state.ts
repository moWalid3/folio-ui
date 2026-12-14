import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css',
  host: { class: 'empty-state', role: 'status' },
})
export class EmptyStateComponent {
  readonly iconClass = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
