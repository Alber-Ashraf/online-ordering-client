import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule, MatTableDataSource } from '@angular/material/table'; // Added MatTableDataSource
import { MatMenuModule } from '@angular/material/menu';    
import { MatButtonModule } from '@angular/material/button'; 

import { AdminService } from '../../../core/services/admin.service';
import { DashboardStatisticsDto } from '../../../models/admin.model';
import { OrderDto, OrderStatus } from '../../../models/order.model'; 

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule, 
    MatTableModule, MatMenuModule, MatButtonModule  
  ],
  providers: [DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private adminService = inject(AdminService);

  stats: DashboardStatisticsDto | null = null;
  
  // FIX: Use MatTableDataSource for perfect table reactivity
  recentOrders = new MatTableDataSource<OrderDto>([]);

  isLoadingStats = signal(true);
  isLoadingOrders = signal(true);

  displayedColumns: string[] = ['id', 'date', 'amount', 'status', 'actions']; 

  availableStatuses = [
    { value: OrderStatus.Pending, label: 'Pending' },
    { value: OrderStatus.Confirmed, label: 'Confirmed' },
    { value: OrderStatus.Preparing, label: 'Preparing' },
    { value: OrderStatus.OutForDelivery, label: 'Out for Delivery' },
    { value: OrderStatus.Delivered, label: 'Delivered' },
    { value: OrderStatus.Cancelled, label: 'Cancelled' }
  ];

  ngOnInit(): void {
    this.loadStatistics();
    this.loadRecentOrders();
  }

  loadStatistics(): void {
    this.adminService.getStatistics().subscribe({
      next: (res) => {
        const data = res?.Data || (res as any)?.data || res || {};
        
        this.stats = {
          TotalSales: data.TotalSales ?? data.TotalSales ?? 0,
          TotalOrders: data.TotalOrders ?? data.TotalOrders ?? 0,
          TotalProducts: data.TotalProducts ?? data.TotalProducts ?? 0,
          TotalUsers: data.TotalUsers ?? data.TotalUsers ?? 0
        };
        
        this.isLoadingStats.set(false);
      },
      error: (err) => {
        console.error('Failed to load stats:', err);
        this.isLoadingStats.set(false);
      }
    });
  }

  loadRecentOrders(): void {
    this.isLoadingOrders.set(true); 

    this.adminService.getAllOrders().subscribe({
      next: (res) => {
        // ULTIMATE FALLBACK: Check if res is the array itself, or if it's wrapped in Data/data
        let allOrders: OrderDto[] = [];
        if (Array.isArray(res)) {
          allOrders = res;
        } else {
          allOrders = res?.Data || (res as any)?.data || [];
        }

        // Apply data to the MatTableDataSource
        this.recentOrders.data = allOrders;
        this.isLoadingOrders.set(false); 
      },
      error: (err) => {
        console.error('ADMIN ORDERS ERROR:', err);
        this.isLoadingOrders.set(false);
      }
    });
  }

  updateOrderStatus(order: OrderDto, newStatus: OrderStatus): void {
    // Check both Casing scenarios for the ID
    const orderId = order.Id || (order as any).id;
    const command = { OrderId: orderId, NewStatus: newStatus };
    
    this.isLoadingOrders.set(true); 

    this.adminService.changeOrderStatus(orderId, command).subscribe({
      next: () => {
        this.loadStatistics(); 
        this.loadRecentOrders(); 
      },
      error: (err) => {
        console.error('Failed to update status', err);
        this.isLoadingOrders.set(false); 
      }
    });
  }
}