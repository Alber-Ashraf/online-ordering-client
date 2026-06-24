import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);
  
  private baseUrl = `${environment.apiUrl}/Auth`; 

  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.loadCurrentUser();
  }

  private loadCurrentUser(): void {
    const user = this.tokenService.getDecodedToken(); 
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  public login(credentials: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, credentials).pipe(
      tap((response: any) => {
        if (!response.Succeeded) {
          throw new Error(response.Message || 'Login failed');
        }

        const token        = response.Data?.Token?.AccessToken;
        const refreshToken = response.Data?.Token?.RefreshToken;

        if (!token) {
          throw new Error('No access token found in response.');
        }

        this.tokenService.setTokens(token, refreshToken);

        const decodedUser = this.tokenService.getDecodedToken();
        this.currentUserSubject.next(decodedUser);
      })
    );
  }

  public register(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, userData);
  }

  public logout(): void {
    this.tokenService.clearTokens();
    this.currentUserSubject.next(null);
  }
}