import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  failedLoginAttempts?: number;
  lockUntil?: number;
}


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:5000/api/auth'; // <-- your backend API
  constructor(private http: HttpClient) {}

  // Signup
  signup(payload:any): Observable<any> {
    return this.http.post(`${this.baseUrl}/signup`, payload)
      .pipe(catchError(this.handleError));
  }

  // Login
  login(payload:any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, payload)
      .pipe(catchError(this.handleError));
  // save user info
   }
  isLoggedIn(): any {
    return localStorage.getItem('user') ? true : false;
  }
  
  // visitor Count
  getVisitorCount(): Observable<{ total: number }> {
  return this.http.get<{ total: number }>(`${this.baseUrl}/count`);
}
  setUser(user: any): void {
    // stringify:to convert the object to a string before storing
    localStorage.setItem('user', JSON.stringify(user));
  };
 
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

   getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user):null;
  }

  

  getToken(): string | null {
    return localStorage.getItem('token');
  }

   searchUsers(query: string): Observable<User[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<User[]>(`${this.baseUrl}/search`, { params })
      .pipe(catchError(this.handleError));
  }

  // Error handler
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Something went wrong!';
    if (error.error?.message) {
      errorMessage = error.error.message;
    }
    return throwError(() => errorMessage);
  }
   logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
}
