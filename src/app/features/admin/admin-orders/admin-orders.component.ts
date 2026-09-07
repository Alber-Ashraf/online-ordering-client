import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { OrderService } from '../../../core/services/order.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderDto, OrderStatus } from '../../../models/order.model';

@Component({
  selector: 'app-admin-orders',
  imports: [CommonModule, MatTableModule, MatCardModule, MatSelectModule, MatProgressSpinnerModule],
  providers: [DatePipe],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="fw-bold mb-0">Manage All Orders</h2>
    </div>

    <mat-card class="shadow-sm">
        @if (isLoading()) {
            <div class="d-flex justify-content-center py-5"><mat-spinner diameter="40"></mat-spinner></div>
        } @else {
            <table mat-table [dataSource]="orders" class="w-100">
                <ng-container matColumnDef="id">
                    <th mat-header-cell *matHeaderCellDef> Order ID </th>
                    <td mat-cell *matCellDef="let element"> #{{element.Id}} </td>
                </ng-container>

                <ng-container matColumnDef="date">
                    <th mat-header-cell *matHeaderCellDef> Date </th>
                    <td mat-cell *matCellDef="let element"> {{element.OrderDate | date:'short'}} </td>
                </ng-container>

                <ng-container matColumnDef="amount">
                    <th mat-header-cell *matHeaderCellDef> Total </th>
                    <td mat-cell *matCellDef="let element" class="fw-bold text-primary"> \${{element.TotalAmount | number:'1.2-2'}} </td>
                </ng-container>

                <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef> Status </th>
                    <td mat-cell *matCellDef="let element">
                        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="mt-2 mb-2" style="width: 160px;">
                            <mat-select [value]="element.Status" (selectionChange)="changeStatus(element.Id, $event.value)">
                                @for (status of statusOptions; track status.value) {
                                    <mat-option [value]="status.value">{{ status.label }}</mat-option>
                                }
                            </mat-select>
                        </mat-form-field>
                    </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row-hover"></tr>
            </table>
        }
    </mat-card>
  `
})
export class AdminOrdersComponent implements OnInit {
  private orderService = inject(OrderService);
  private notification = inject(NotificationService);

  orders: OrderDto[] = [];
  isLoading = signal(true);
  displayedColumns: string[] = ['id', 'date', 'amount', 'status'];

  statusOptions = [
    { label: 'Pending', value: OrderStatus.Pending },
    { label: 'Confirmed', value: OrderStatus.Confirmed },
    { label: 'Preparing', value: OrderStatus.Preparing },
    { label: 'Out For Delivery', value: OrderStatus.OutForDelivery },
    { label: 'Delivered', value: OrderStatus.Delivered },
    { label: 'Cancelled', value: OrderStatus.Cancelled }
  ];

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.orderService.getAllOrders().subscribe({
      next: (res) => { this.orders = res.Data; this.isLoading.set(false); },
      error: () => this.isLoading.set(false)
    });
  }

  changeStatus(orderId: number, newStatus: OrderStatus): void {
    this.orderService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        this.notification.success('Order status updated!');
        this.loadOrders();
      },
      error: () => this.notification.error('Failed to update status.')
    });
  }
}