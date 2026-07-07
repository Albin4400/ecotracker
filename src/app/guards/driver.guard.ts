import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const driverGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const userStr = localStorage.getItem('user');
  
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      // Check if user role is 'driver'
      if (user.role === 'driver') {
        return true;
      }
    } catch (e) {
      console.error('Error parsing user data:', e);
    }
  }
  
  // User not logged in as driver, redirect to login page
  router.navigate(['/getstarted']);
  return false;
};
