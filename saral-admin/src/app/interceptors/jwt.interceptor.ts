import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../service/auth.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
   constructor(private router: Router, private authservice: AuthService){}
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const token = localStorage.getItem('token');

    console.log('Interceptor called for URL:', request.url);
    console.log('Existing Token:', token);

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log('Authorization Header Attached');
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {

        console.log('------ INTERCEPTOR ERROR ------');
        console.log('Status Code:', error.status);
        console.log('Error Message:', error.message);
        console.log('Full Error Object:', error);
        console.log('-------------------------------');

        // Special handling for 401 Unauthorized
        if (error.status === 401) {
          console.log('Unauthorized – Token expired or invalid');
         
              // Clear local storage / logged-in user
          this.authservice.logout();

          // Redirect to login
          this.router.navigate(['/login1']);
        }

        return throwError(() => error);
      })
    );
  }
}
