import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const userStr = localStorage.getItem('user');

  if (!userStr) {
    router.navigate(['/getstarted']);
    return false;
  }

  try {
    const user = JSON.parse(userStr);
    if (user && user.id) {
      return true;
    }
  } catch {
    localStorage.removeItem('user');
  }

  router.navigate(['/getstarted']);
  return false;
};
