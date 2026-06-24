import { Routes } from '@angular/router';

export const ORDERS_ROUTES: Routes = [
  { 
    path: 'my-orders', 
    loadComponent: () => import('./order-list/order-list.component').then(m => m.OrderListComponent) 
  },
  { 
    path: ':id', 
    loadComponent: () => import('./order-details/order-details.component').then(m => m.OrderDetailsComponent) 
  },
  { path: '', redirectTo: 'my-orders', pathMatch: 'full' }
];