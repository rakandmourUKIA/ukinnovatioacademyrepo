import '@angular/compiler';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Injector, runInInjectionContext } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, Subject, firstValueFrom, of, throwError } from 'rxjs';
import { AdminDialogSave, adminErrorMessage } from '../src/app/admin/shared/admin-dialog-save';
import { AdminPagesService } from '../src/app/admin/pages/admin-pages.service';
import { unsavedChangesGuard } from '../src/app/admin/shared/unsaved-changes.guard';
import { parseEditablePageBlocks } from '../src/app/admin/shared/parse-editable-page-blocks';

for (const json of ['', 'not json', '{}', '[null]', '[{"type":"hero"}]', '[{"id":"a","type":"hero","content":[]}]', '[{"id":"a","type":"hero","content":{}},{"id":"a","type":"hero","content":{}}]']) {
  test('the editor rejects malformed blocks instead of replacing them with an empty page: ' + json, () => {
    assert.throws(() => parseEditablePageBlocks(json));
  });
}

test('editing preserves all saved block data, including unknown types and fields', () => {
  const blocks = [{ id: 'original-id', type: 'future-block', content: { heading: 'Keep this', nested: { value: 42 } }, extension: true }];
  assert.deepEqual(parseEditablePageBlocks(JSON.stringify(blocks)), blocks);
  assert.deepEqual(parseEditablePageBlocks('[]'), []);
});

test('failed saves preserve form values, keep the dialog open and allow retry', () => {
  let closed = false;
  const ref = { disableClose: false, close: () => { closed = true; } };
  const form = new FormGroup({ name: new FormControl('Unsaved category') });
  const state = new AdminDialogSave<{ name: string }>(ref);
  const request = new Subject<unknown>();
  state.run({ name: 'Unsaved category' }, () => request, form);
  assert.equal(state.saving(), true);
  assert.equal(form.disabled, true);
  assert.equal(ref.disableClose, true);
  request.error(new HttpErrorResponse({ status: 400, error: { message: 'That slug already exists.' } }));
  assert.equal(closed, false);
  assert.equal(state.saving(), false);
  assert.equal(form.enabled, true);
  assert.equal(form.getRawValue().name, 'Unsaved category');
  assert.equal(state.error(), 'That slug already exists.');
  assert.equal(ref.disableClose, false);
});

test('a save closes only on success and repeated clicks do not submit twice', () => {
  let closes = 0;
  let requests = 0;
  const state = new AdminDialogSave<{ name: string }>({ close: () => { closes++; } });
  const request = new Subject<unknown>();
  const save = () => { requests++; return request; };
  state.run({ name: 'Category' }, save);
  state.run({ name: 'Category' }, save);
  assert.equal(requests, 1);
  assert.equal(closes, 0);
  request.next({ id: 'saved' });
  request.complete();
  assert.equal(closes, 1);
  assert.equal(state.saving(), false);
});

test('validation errors are readable and server internals are not displayed', () => {
  const validation = new HttpErrorResponse({ status: 400, error: { errors: { Name: ['Name is required.'], Slug: ['Slug is too long.'] } } });
  assert.equal(adminErrorMessage(validation), 'Name is required. Slug is too long.');
  const server = new HttpErrorResponse({ status: 500, error: { message: 'Private database exception details' } });
  assert.equal(adminErrorMessage(server).includes('Private database'), false);
});

function pagesService(response: Observable<unknown>) {
  const injector = Injector.create({ providers: [{ provide: HttpClient, useValue: { get: () => response } }] });
  return runInInjectionContext(injector, () => new AdminPagesService());
}

test('a missing legacy page can start with defaults', async () => {
  const service = pagesService(throwError(() => new HttpErrorResponse({ status: 404 })));
  assert.deepEqual(await firstValueFrom(service.get('new-page')), {});
});

test('failed page loads are not converted into empty content', async () => {
  const service = pagesService(throwError(() => new HttpErrorResponse({ status: 500 })));
  await assert.rejects(firstValueFrom(service.get('existing-page')));
});

test('network failures are not converted into empty content', async () => {
  const service = pagesService(throwError(() => new HttpErrorResponse({ status: 0 })));
  await assert.rejects(firstValueFrom(service.get('existing-page')));
});

for (const contentJson of ['not json', '[]', '{"_sections":"broken"}', '{"_sections":"[1]"}']) {
  test('malformed legacy page content is rejected: ' + contentJson, async () => {
    const service = pagesService(of({ contentJson }));
    await assert.rejects(firstValueFrom(service.get('existing-page')));
  });
}

test('valid page data survives loading unchanged', async () => {
  const content = { heading: 'Saved heading', _sections: '[{"titleLine1":"Saved section"}]' };
  const service = pagesService(of({ contentJson: JSON.stringify(content) }));
  assert.deepEqual(await firstValueFrom(service.get('existing-page')), content);
});

function guard(dirty: boolean, confirmed: boolean, saving = false) {
  let opened = 0;
  let notified = 0;
  const injector = Injector.create({ providers: [
    { provide: MatDialog, useValue: { open: () => { opened++; return { afterClosed: () => of(confirmed) }; } } },
    { provide: MatSnackBar, useValue: { open: () => { notified++; } } },
  ] });
  const result = runInInjectionContext(injector, () => unsavedChangesGuard(
    { hasUnsavedChanges: () => dirty, isSaving: () => saving },
    {} as ActivatedRouteSnapshot, {} as RouterStateSnapshot, {} as RouterStateSnapshot,
  ));
  return { result, opened, notified };
}

test('unchanged editors navigate without a warning', () => {
  const { result, opened } = guard(false, false);
  assert.equal(result, true);
  assert.equal(opened, 0);
});

test('canceling the unsaved-change warning keeps the editor open', async () => {
  const { result, opened } = guard(true, false);
  assert.equal(await firstValueFrom(result as Observable<boolean>), false);
  assert.equal(opened, 1);
});

test('confirmed navigation can discard an unsaved draft', async () => {
  const { result } = guard(true, true);
  assert.equal(await firstValueFrom(result as Observable<boolean>), true);
});

test('an in-flight save cannot be interrupted by route navigation', () => {
  const { result, opened, notified } = guard(true, true, true);
  assert.equal(result, false);
  assert.equal(opened, 0);
  assert.equal(notified, 1);
});
