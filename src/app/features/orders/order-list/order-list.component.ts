import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core'; // <-- Import ChangeDetectorRef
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
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule],
  providers: [DatePipe],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit {
  private orderService = inject(OrderService);
  private cdr = inject(ChangeDetectorRef); // <-- Inject CDR
  orders: OrderDto[] = [];
  isLoading = true;

  OrderStatusEnum = OrderStatus;

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: (res) => {
        this.orders = res.Data;
        this.isLoading = false;
        this.cdr.detectChanges(); // <-- Force redraw
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges(); // <-- Force redraw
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