import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenService } from '../services/token.service';

export const homeRedirectGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  // Get the token data
  const decodedToken = tokenService.getDecodedToken();

  if (decodedToken) {
    const userRole = decodedToken?.role || decodedToken?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

    if (userRole === 'Administrator') {
      router.navigate(['/admin/dashboard']); 
      return false;
    }
  }

  return true;
};