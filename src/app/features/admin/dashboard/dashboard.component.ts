import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';     
import { MatButtonModule } from '@angular/material/button'; 

import { AdminService } from '../../../core/services/admin.service';
import { DashboardStatisticsDto } from '../../../models/admin.model';
import { OrderDto, OrderStatus } from '../../../models/order.model'; 


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    MatCardModule, 
    MatIconModule, 
    MatProgressSpinnerModule, 
    MatTableModule,
    MatMenuModule,   
    MatButtonModule  
  ],
  providers: [DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  stats: DashboardStatisticsDto | null = null;
  recentOrders: OrderDto[] = [];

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
        this.stats = res.Data;
        this.isLoadingStats.set(false);
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('Failed to load stats:', err);
        this.isLoadingStats.set(false);
        this.cdr.detectChanges(); 
      }
    });
  }

  loadRecentOrders(): void {
    this.isLoadingOrders.set(true); 

    this.adminService.getAllOrders().subscribe({
      next: (res) => {
        const allOrders = res.Data || (res as any).data || [];
        this.recentOrders = [...allOrders]; 
        
        this.isLoadingOrders.set(false); 
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('ADMIN API ERROR:', err);
        this.isLoadingOrders.set(false);
        this.cdr.detectChanges(); 
      }
    });
  }


  updateOrderStatus(order: OrderDto, newStatus: OrderStatus, newStatusLabel: string): void {
    const command = { OrderId: order.Id, NewStatus: newStatus };
    
    this.isLoadingOrders.set(true); 

    this.adminService.changeOrderStatus(order.Id, command).subscribe({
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