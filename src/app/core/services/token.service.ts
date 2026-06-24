import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { jwtDecode } from 'jwt-decode';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  
  private platformId = inject(PLATFORM_ID);

  setTokens(token: string, refreshToken: string): void {
    if (!token || !refreshToken) {
      console.error('TokenService: attempted to store invalid token(s)', { token, refreshToken });
      throw new Error('Invalid tokens received from server');
    }
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.TOKEN_KEY, token);
      localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
    }
  }

  getToken(): string | null { 
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }
  
  getRefreshToken(): string | null { 
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }
    return null;
  }

  clearTokens(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    }
  }

  getDecodedToken(): any {
    const token = this.getToken();
    if (!token || token === 'undefined' || token === 'null') {
      return null;
    }
    try {
      return jwtDecode(token);
    } catch (e) {
      console.error('TokenService: failed to decode token', e);
      this.clearTokens(); 
      return null;
    }
  }
}