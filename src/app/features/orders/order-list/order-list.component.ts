import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { OrderService } from '../../../core/services/order.service';
import { OrderDto, OrderStatus } from '../../../models/order.model';

@Component({
  selector: 'app-order-list',
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule],
  providers: [DatePipe],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit {
  private orderService = inject(OrderService);
  orders: OrderDto[] = [];
  isLoading = signal(true);

  OrderStatusEnum = OrderStatus;

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: (res) => {
        this.orders = res.Data;
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  getStatusColor(status: OrderStatus): string {
    switch(status) {
      case OrderStatus.Pending: return 'bg-warning text-dark';
      case OrderStatus.Confirmed: return 'bg-info text-white';
      case OrderStatus.Preparing: return 'bg-primary text-white';
      case OrderStatus.OutForDelivery: return 'bg-secondary text-white';
      case OrderStatus.Delivered: return 'bg-success text-white';
      case OrderStatus.Cancelled: return 'bg-danger text-white';
      default: return 'bg-light text-dark';
    }
  }
}