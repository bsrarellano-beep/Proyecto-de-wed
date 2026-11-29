import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TokenService } from './token.service';

export const authGuard: CanActivateFn = () => {
  if (inject(TokenService).tiene()) {
    return true;
  }
  inject(Router).navigate(['/auth/login']);
  return false;
};
