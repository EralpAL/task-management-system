import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  if (!req.url.startsWith(environment.apiUrl + '/') || /\/auth\/(login|register)$/.test(req.url)) {
    return next(req);
  }
  const auth = inject(AuthService);
  const token = auth.getToken();
  if (!token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: 'Bearer ' + token } })).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && auth.getToken() === token) auth.logout();
      return throwError(() => error);
    })
  );
};
