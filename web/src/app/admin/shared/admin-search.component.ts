import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-admin-search',
  standalone: true,
  imports: [FormsModule, MatIconModule, MatButtonModule, MatTooltipModule],
  template: `
    <div class="toolbar">
      <div class="search"><mat-icon aria-hidden="true">search</mat-icon><input type="search" [attr.aria-label]="label()" [placeholder]="label()" [ngModel]="query()" (ngModelChange)="queryChange.emit($event)" />
        @if (query()) { <button mat-icon-button type="button" (click)="queryChange.emit('')" aria-label="Clear search" matTooltip="Clear search"><mat-icon>close</mat-icon></button> }
      </div>
      <span role="status">{{ count() }} of {{ total() }}</span>
    </div>
  `,
  styles: [`
    .toolbar { display: flex; align-items: center; gap: 16px; margin: 0 0 16px; }
    .search { display: flex; align-items: center; flex: 1; min-width: 0; max-width: 480px; gap: 10px; height: 44px; padding: 0 12px; background: white; border: 1px solid var(--line); border-radius: 6px; }
    .search:focus-within { outline: 2px solid var(--primary); outline-offset: 2px; }
    .search > mat-icon { flex-shrink: 0; color: #505a6b; width: 20px; height: 20px; font-size: 20px; }
    input { width: 100%; min-width: 0; flex: 1; border: 0; background: transparent; outline: 0; font: inherit; font-size: 14px; color: var(--ink); }
    input::-webkit-search-cancel-button { -webkit-appearance: none; }
    button { flex-shrink: 0; margin-right: -10px; }
    span { margin-left: auto; flex-shrink: 0; color: #505a6b; font-size: 13px; font-variant-numeric: tabular-nums; }
  `],
})
export class AdminSearchComponent {
  query = input('');
  queryChange = output<string>();
  label = input('Search');
  count = input(0);
  total = input(0);
}
