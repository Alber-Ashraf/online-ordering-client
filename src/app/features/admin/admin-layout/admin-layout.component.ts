import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  template: `
    <div class="d-flex flex-column flex-md-row min-vh-100 bg-light">
      
      <nav class="admin-nav d-flex flex-row flex-md-column p-2 p-md-3 shadow-sm position-sticky top-0 z-3 align-items-center align-items-md-stretch">
        
        <div class="brand-section d-flex flex-column align-items-center justify-content-center border-end border-md-end-0 border-md-bottom border-secondary border-opacity-25 pe-3 pe-md-0 pb-md-4 mb-md-3">
          <mat-icon class="text-white">storefront</mat-icon>
          <span class="text-white fw-bold mt-2 d-none d-md-block fs-5">Admin Portal</span>
        </div>

        <div class="nav-links d-flex flex-row flex-md-column gap-2 flex-grow-1 px-3 px-md-0 hide-scrollbar">
          
          <a routerLink="/admin" routerLinkActive="active-link" [routerLinkActiveOptions]="{exact: true}" 
             class="nav-item text-white d-flex align-items-center px-3 py-2 rounded text-decoration-none">
            <mat-icon>dashboard</mat-icon>
            <span class="ms-2 fw-medium text-nowrap d-none d-sm-block">Dashboard</span>
          </a>

          <a routerLink="/admin/categories" routerLinkActive="active-link" 
             class="nav-item text-white d-flex align-items-center px-3 py-2 rounded text-decoration-none">
            <mat-icon>category</mat-icon>
            <span class="ms-2 fw-medium text-nowrap d-none d-sm-block">Categories</span>
          </a>

          <a routerLink="/admin/products" routerLinkActive="active-link" 
             class="nav-item text-white d-flex align-items-center px-3 py-2 rounded text-decoration-none">
            <mat-icon>restaurant_menu</mat-icon>
            <span class="ms-2 fw-medium text-nowrap d-none d-sm-block">Products</span>
          </a>

        </div>

        <div class="exit-section mt-0 mt-md-auto ps-3 ps-md-0 border-start border-md-start-0 border-md-top border-secondary border-opacity-25 pt-md-4 d-flex align-items-center">
          <a (click)="logout()" style="cursor: pointer;" class="nav-item text-danger d-flex align-items-center px-3 py-2 rounded text-decoration-none w-100 hover-danger">
            <mat-icon>logout</mat-icon>
            <span class="ms-2 fw-medium text-nowrap d-none d-sm-block">Exit Admin</span>
          </a>
        </div>

      </nav>

      <main class="flex-grow-1">
        <router-outlet></router-outlet>
      </main>

    </div>
  `,
  styles: [`
    .admin-nav { background-color: #1e1e2d !important; }
    @media (min-width: 768px) { .admin-nav { width: 250px; height: 100vh; } }
    @media (max-width: 767px) { .admin-nav { width: 100%; } .nav-links { overflow-x: auto; -webkit-overflow-scrolling: touch; } }
    .nav-item { transition: all 0.2s ease-in-out; opacity: 0.7; }
    .nav-item:hover { opacity: 1; background-color: rgba(255, 255, 255, 0.05); }
    .active-link { background-color: #0d6efd !important; opacity: 1 !important; }
    .hover-danger { opacity: 1; }
    .hover-danger:hover { background-color: rgba(220, 53, 69, 0.15) !important; }
    .hide-scrollbar::-webkit-scrollbar { display: none; }
    .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class AdminLayoutComponent {
  // FIX: Inject the required services
  private authService = inject(AuthService);
  private router = inject(Router);

  // FIX: Execute the real logout flow
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}