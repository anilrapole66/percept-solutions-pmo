import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../environments/enivornment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = environment.apiBaseUrl;
  // BehaviorSubject holds login state, initial value based on token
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
        // Store token and update observable
        if (response) {
          localStorage.setItem('token', response.token);
          this.isLoggedInSubject.next(true);
        }
        if (response?.user) {
          localStorage.setItem('userId', response.user.id);
          localStorage.setItem('username', response.user.username);
          this.usernameSubject.next(response.user.username);
          this.userIdSubject.next(response.user.id);
        }
      })
    );
  }

  getUserId(): number | null {
    const id = this.userIdSubject.value;
    return id ? id : null;
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('userId');
    this.isLoggedInSubject.next(false);
    this.usernameSubject.next('');
    this.userIdSubject.next(null);
  }
}
