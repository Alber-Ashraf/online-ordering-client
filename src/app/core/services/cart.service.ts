import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartDto, AddToCartDto, UpdateCartItemDto } from '../../models/cart.model';
import { ApiResponse } from '../../models/category.model'; 
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private notification = inject(NotificationService);
  private baseUrl = `${environment.apiUrl}/Cart`;

  private cartSubject = new BehaviorSubject<CartDto | null>(null);
  public cart$ = this.cartSubject.asObservable();

  getCart(): Observable<ApiResponse<CartDto>> {
    return this.http.get<ApiResponse<CartDto>>(this.baseUrl).pipe(
      // FIX: Ensure this is capital Data to match your C# ApiResponse wrapper
      tap(res => this.cartSubject.next(res.Data)) 
    );
  }

  addToCart(payload: AddToCartDto): Observable<ApiResponse<any>> {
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