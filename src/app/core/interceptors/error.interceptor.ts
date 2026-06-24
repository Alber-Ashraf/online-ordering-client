import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Here you would trigger token refresh logic. If it fails -> authService.logout()
        authService.logout();
        notificationService.error('Session expired. Please login again.');
      } else if (error.status === 403) {
        notificationService.error('You do not have permission to perform this action.');
      } else if (error.error?.message) {
        notificationService.error(error.error.message); // Display API backend message
      } else {
        notificationService.error('An unexpected error occurred.');
      }
      return throwError(() => error);
    })
  );
};