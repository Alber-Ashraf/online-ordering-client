import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'categories', loadComponent: () => import('./categories/category-list/category-list.component').then(m => m.CategoryListComponent) },
      { path: 'orders', loadComponent: () => import('./admin-orders/admin-orders.component').then(m => m.AdminOrdersComponent) },
      { path: 'products', loadComponent: () => import('./admin-products/admin-products.component').then(m => m.AdminProductsComponent) },
      {path:  'product-images', loadComponent: () => import('./product-images/product-images.component').then(m => m.ProductImagesComponent)},
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];