import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const token = localStorage.getItem('tienda_token') || sessionStorage.getItem('tienda_token');
  if (token) return true;
  inject(Router).navigate(['/auth/login']);
  return false;
};
