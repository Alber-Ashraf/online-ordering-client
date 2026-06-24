import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateOrderDto, OrderDto, OrderStatus } from '../../models/order.model';
import { ApiResponse } from '../../models/category.model'; 

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/Orders`;

  // --- USER ENDPOINTS ---
  createOrder(payload: CreateOrderDto): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.baseUrl, payload);
  }

  getMyOrders(): Observable<ApiResponse<OrderDto[]>> {
    return this.http.get<ApiResponse<OrderDto[]>>(`${this.baseUrl}/my-orders`);
  }

  getOrderById(id: number): Observable<ApiResponse<OrderDto>> {
    return this.http.get<ApiResponse<OrderDto>>(`${this.baseUrl}/${id}`);
  }

  cancelOrder(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${id}`);
  }

  // --- ADMIN ENDPOINTS ---
  getAllOrders(): Observable<ApiResponse<OrderDto[]>> {
    return this.http.get<ApiResponse<OrderDto[]>>(this.baseUrl);
  }

  updateOrderStatus(orderId: number, newStatus: OrderStatus): Observable<ApiResponse<any>> {
    const payload = { OrderId: orderId, NewStatus: newStatus };
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/${orderId}/status`, payload);
  }
}