import { Component, input } from '@angular/core';

@Component({
  selector: 'app-inline-alert',
  templateUrl: './inline-alert.html',
  styleUrl: './inline-alert.css',
  host: { class: 'inline-alert', role: 'alert', 'aria-live': 'assertive' },
})
export class InlineAlertComponent {
  readonly message = input.required<string>();
  readonly iconClass = input('pi pi-info-circle');
}
