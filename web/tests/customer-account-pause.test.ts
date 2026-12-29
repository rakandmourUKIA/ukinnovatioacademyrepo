import '@angular/compiler';
import assert from 'node:assert/strict';
import test from 'node:test';
import { routes } from '../src/app/app.routes';
import { adminRoutes } from '../src/app/admin/admin.routes';
import { adminAnonGuard } from '../src/app/admin/auth.guard';

for (const path of ['login', 'signup', 'forgot-password', 'dashboard']) {
  test(`/${path} redirects to the catalogue instead of loading a customer account page`, () => {
    const route = routes.find(route => route.path === path)!;
    assert.equal(route.redirectTo, 'courses');
    assert.equal(route.pathMatch, 'full');
    assert.equal(route.loadComponent, undefined);
  });
}

test('admin login remains a separate, reachable route with its existing guard', () => {
  const admin = routes.find(route => route.path === 'admin')!;
  const login = adminRoutes.find(route => route.path === 'login')!;
  assert.equal(typeof admin.loadChildren, 'function');
  assert.equal(admin.redirectTo, undefined);
  assert.equal(typeof login.loadComponent, 'function');
  assert.deepEqual(login.canActivate, [adminAnonGuard]);
  assert.equal(login.redirectTo, undefined);
});
