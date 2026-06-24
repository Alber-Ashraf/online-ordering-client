import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, switchMap, EMPTY } from 'rxjs'; 
import { Router } from '@angular/router'; 
import { environment } from '../../../environments/environment';
import { CartDto, AddToCartDto, UpdateCartItemDto } from '../../models/cart.model';
import { ApiResponse } from '../../models/category.model'; 
import { NotificationService } from './notification.service';
import { TokenService } from './token.service'; 

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private notification = inject(NotificationService);
  private tokenService = inject(TokenService); 
  private router = inject(Router);            
  private baseUrl = `${environment.apiUrl}/Cart`;

  private cartSubject = new BehaviorSubject<CartDto | null>(null);
  public cart$ = this.cartSubject.asObservable();

  getCart(): Observable<ApiResponse<CartDto>> {
    return this.http.get<ApiResponse<CartDto>>(this.baseUrl).pipe(
      tap(res => this.cartSubject.next(res.Data)) 
    );
  }

  addToCart(payload: AddToCartDto): Observable<ApiResponse<any>> {
    const decodedToken = this.tokenService.getDecodedToken();
    
    if (!decodedToken) {
      this.notification.error('Please log in to add items to your cart.');
      this.router.navigate(['/auth/login']);
      return EMPTY; 
    }

    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/items`, payload).pipe(
      tap(() => this.notification.success('Item added to cart!')),
      switchMap(() => this.getCart())
    );
  }

  updateQuantity(cartItemId: number, payload: UpdateCartItemDto): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/items/${cartItemId}`, payload).pipe(
      switchMap(() => this.getCart())
    );
  }

  removeItem(cartItemId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/items/${cartItemId}`).pipe(
      tap(() => this.notification.success('Item removed')),
      switchMap(() => this.getCart())
    );
  }

  clearCart(): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(this.baseUrl).pipe(
      tap(() => this.cartSubject.next(null)),
      tap(() => this.notification.success('Cart cleared'))
    );
  }
}