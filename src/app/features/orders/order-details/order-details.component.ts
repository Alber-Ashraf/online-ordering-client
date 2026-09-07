import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { OrderService } from '../../../core/services/order.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderDto, OrderStatus } from '../../../models/order.model';

@Component({
  selector: 'app-order-details',
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule, MatDividerModule],
  providers: [DatePipe],
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss']
})
export class OrderDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private orderService = inject(OrderService);
  private notification = inject(NotificationService);

  order: OrderDto | null = null;
  isLoading = signal(true);
  OrderStatusEnum = OrderStatus;

  trackingSteps = [
    { label: 'Pending', value: OrderStatus.Pending },
    { label: 'Confirmed', value: OrderStatus.Confirmed },
    { label: 'Preparing', value: OrderStatus.Preparing },
    { label: 'Out For Delivery', value: OrderStatus.OutForDelivery },
    { label: 'Delivered', value: OrderStatus.Delivered }
  ];

  ngOnInit(): void {
    const orderId = Number(this.route.snapshot.paramMap.get('id'));
    if (orderId) {
      this.fetchOrder(orderId);
    } else {
      this.router.navigate(['/orders/my-orders']);
    }
  }

  fetchOrder(id: number): void {
    this.orderService.getOrderById(id).subscribe({
      next: (res) => {
        this.order = res.Data;
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  cancelOrder(): void {
    if(!this.order || this.order.Status !== OrderStatus.Pending) return;

    if(confirm('Are you sure you want to cancel this order?')) {
      this.isLoading.set(true);

      this.orderService.cancelOrder(this.order.Id).subscribe({
        next: () => {
          this.notification.success('Order cancelled successfully.');
          this.fetchOrder(this.order!.Id); 
        },
        error: () => {
          this.isLoading.set(false);
        }
      });
    }
  }

  isStepCompleted(stepValue: OrderStatus): boolean {
    if (!this.order) return false;
    return this.order.Status >= stepValue && this.order.Status !== OrderStatus.Cancelled;
  }

  isStepActive(stepValue: OrderStatus): boolean {
    if (!this.order) return false;
    return this.order.Status === stepValue;
  }
}