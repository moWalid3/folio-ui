import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AUTH_TOKEN_KEY } from '../constants/auth';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const token = typeof localStorage === 'undefined' ? null : localStorage.getItem(AUTH_TOKEN_KEY);
  return next(
    token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request,
  ).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        token &&
        !request.url.endsWith('/authentication/login')
      ) {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        void router.navigateByUrl('/sign-in');
      }
      return throwError(() => error);
    }),
  );
};
