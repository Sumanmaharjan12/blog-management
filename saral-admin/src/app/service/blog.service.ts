import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface BlogPost {
  _id?: string;
  slug?: string;
  title: string;
  content: string;
  category: string[];
  tags: string[];
  heroImage?: string | null;
  publishDate: string;
  author: string;
  status: 'draft' | 'published';
  featured?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private apiUrl = 'http://localhost:5000/api/blogs';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  createBlog(blog: FormData): Observable<any> {
    return this.http.post(this.apiUrl, blog, { headers: this.getAuthHeaders() })
      .pipe(catchError(this.handleError));
  }

  getPublishedBlogs(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.apiUrl}?status=published`)
      .pipe(catchError(this.handleError));
  }

  updateBlog(slug: string, blog: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/${encodeURIComponent(slug)}`, blog, { headers: this.getAuthHeaders() })
      .pipe(catchError(this.handleError));
  }

  getAllBlogs(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(this.apiUrl, { headers: this.getAuthHeaders() })
      .pipe(catchError(this.handleError));
  }

  getBlogBySlug(slug: string): Observable<BlogPost> {
    const encodedSlug = encodeURIComponent(slug); // ✅ encode slug
    return this.http.get<BlogPost>(`${this.apiUrl}/${encodedSlug}`, { headers: this.getAuthHeaders() })
      .pipe(catchError(this.handleError));
  }

  deleteBlog(slug: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${encodeURIComponent(slug)}`, { headers: this.getAuthHeaders() })
      .pipe(catchError(this.handleError));
  }

  getBlogCount(): Observable<any> {
    return this.http.get(`${this.apiUrl}/count`, { headers: this.getAuthHeaders() })
      .pipe(catchError(this.handleError));
  }

  searchBlogs(query: string): Observable<BlogPost[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<BlogPost[]>(`${this.apiUrl}/search`, { headers: this.getAuthHeaders(), params })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Something went wrong!';
    if (error.error?.message) {
      errorMessage = error.error.message;
    }
    return throwError(() => errorMessage);
  }
}
