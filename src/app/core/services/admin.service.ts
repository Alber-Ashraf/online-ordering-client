import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardStatisticsDto, ChangeOrderStatusCommand } from '../../models/admin.model';
import { OrderDto } from '../../models/order.model';
import { ApiResponse } from '../../models/category.model'; 

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  getStatistics(): Observable<ApiResponse<DashboardStatisticsDto>> {
    return this.http.get<ApiResponse<DashboardStatisticsDto>>(`${environment.apiUrl}/Dashboard/statistics`);
  }

  getAllOrders(): Observable<ApiResponse<OrderDto[]>> {
    return this.http.get<ApiResponse<OrderDto[]>>(`${environment.apiUrl}/Orders/all`);
  }

  changeOrderStatus(orderId: number, command: ChangeOrderStatusCommand): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${environment.apiUrl}/Orders/${orderId}/status`, command);
  }
}