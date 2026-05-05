import { Component, input } from '@angular/core';

@Component({
  selector: 'app-status-message',
  standalone: true,
  template: `
    @if (message()) {
      <p class="status" [class.error]="tone() === 'error'">{{ message() }}</p>
    }
  `,
  styles: [`
    .status {
      border: 1px solid #b8d4bd;
      border-radius: 6px;
      color: #176326;
      margin: 0;
      padding: 10px 12px;
    }

    .error {
      border-color: #e8bab7;
      color: #a73328;
    }
  `]
})
export class StatusMessageComponent {
  readonly message = input<string | null>(null);
  readonly tone = input<'success' | 'error'>('success');
}
