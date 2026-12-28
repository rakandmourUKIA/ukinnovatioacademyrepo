import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { map } from 'rxjs';
import { ConfirmDialogComponent } from './confirm-dialog.component';

export interface UnsavedChangesEditor { hasUnsavedChanges(): boolean; isSaving?(): boolean; }

export const unsavedChangesGuard: CanDeactivateFn<UnsavedChangesEditor> = (editor) => {
  if (editor.isSaving?.()) {
    inject(MatSnackBar).open('Wait for saving to finish.', 'Dismiss', { duration: 2500 });
    return false;
  }
  if (!editor.hasUnsavedChanges()) return true;
  return inject(MatDialog).open(ConfirmDialogComponent, {
    data: { title: 'Leave without saving?', message: 'Your unsaved changes will be lost.', confirmLabel: 'Leave without saving' },
    width: '440px', maxWidth: '96vw',
  }).afterClosed().pipe(map((confirmed) => confirmed === true));
};
