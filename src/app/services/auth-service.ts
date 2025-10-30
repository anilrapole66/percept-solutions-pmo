import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../environments/enivornment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = environment.apiBaseUrl;

  private isLoggedInSubject = new BehaviorSubject<boolean>(!!localStorage.getItem('token'));
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  private usernameSubject = new BehaviorSubject<string>(localStorage.getItem('username') || '');
  public username$ = this.usernameSubject.asObservable();

  private userIdSubject = new BehaviorSubject<number | null>(
    localStorage.getItem('userId') ? Number(localStorage.getItem('userId')) : null
  );
  public userId$ = this.userIdSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/login/`, { username, password }).pipe(
      tap((response: any) => {
        const token = response?.token;
        const user = response?.user || {};

        if (token) {
          localStorage.setItem('token', token);
          this.isLoggedInSubject.next(true);
        }

        if (user?.id) {
          localStorage.setItem('userId', user.id);
          this.userIdSubject.next(user.id);
        }

        if (user?.username || response?.username) {
          const name = user.username || response.username;
          localStorage.setItem('username', name);
          this.usernameSubject.next(name);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('userId');
    this.isLoggedInSubject.next(false);
    this.usernameSubject.next('');
    this.userIdSubject.next(null);
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }

  get username(): string | null {
    return localStorage.getItem('username');
  }

  get userId(): number | null {
    const id = localStorage.getItem('userId');
    return id ? Number(id) : null;
  }

  getUserId(): number | null {
    const id = this.userIdSubject.value;
    return id ? id : null;
  }
}
