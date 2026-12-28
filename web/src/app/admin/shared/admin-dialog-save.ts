import { Component, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl } from '@angular/forms';
import { Observable, defer, finalize } from 'rxjs';

export function adminErrorMessage(error: unknown, fallback = 'Could not save your changes. Please try again.'): string {
  if (!(error instanceof HttpErrorResponse)) return fallback;
  if (error.status === 0) return 'Cannot reach the server. Your changes have not been saved.';
  if (error.status >= 500) return fallback;
  if (typeof error.error?.message === 'string') return error.error.message;
  const errors = error.error?.errors;
  if (errors && typeof errors === 'object') {
    const messages = Object.values(errors).flat().filter((message): message is string => typeof message === 'string');
    if (messages.length) return messages.join(' ');
  }
  return fallback;
}

interface SaveDialogRef<T> {
  disableClose?: boolean;
  close(value?: T): void;
}

export class AdminDialogSave<T> {
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  constructor(private ref: SaveDialogRef<T>) {}

  run(value: T, save: (value: T) => Observable<unknown>, form?: AbstractControl) {
    if (this.saving()) return;
    this.error.set(null);
    this.saving.set(true);
    const previousDisableClose = this.ref.disableClose;
    this.ref.disableClose = true;
    form?.disable({ emitEvent: false });
    defer(() => save(value)).pipe(finalize(() => {
      this.saving.set(false);
      this.ref.disableClose = previousDisableClose;
      form?.enable({ emitEvent: false });
    })).subscribe({
      next: () => this.ref.close(value),
      error: (error) => this.error.set(adminErrorMessage(error)),
    });
  }
}

@Component({
  selector: 'app-admin-save-error',
  standalone: true,
  template: `@if (message()) { <p role="alert">{{ message() }}</p> }`,
  styles: [`p { margin: 0 0 16px; padding: 12px 14px; border-left: 3px solid #a52b30; background: #fff1f0; color: #842029; font-size: 14px; line-height: 1.6; overflow-wrap: anywhere; }`],
})
export class AdminSaveErrorComponent {
  message = input<string | null>(null);
}
