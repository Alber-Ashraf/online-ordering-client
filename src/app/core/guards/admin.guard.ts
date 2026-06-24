import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TokenService } from '../services/token.service';

export const adminGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  
  const decodedToken = tokenService.getDecodedToken();

  const userRole = decodedToken?.role || decodedToken?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

  if (userRole === 'Administrator') {
    return true;
  }
  router.navigate(['/']);
  return false;
};