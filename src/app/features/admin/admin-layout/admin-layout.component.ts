import { Component, inject } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, MatSidenavModule, MatListModule, MatIconModule, MatToolbarModule, MatButtonModule],
  template: `
    <mat-drawer-container class="admin-container">
      <mat-drawer mode="side" opened class="admin-sidebar bg-dark text-white">
        <div class="p-3 text-center border-bottom border-secondary mb-3">
          <mat-icon class="display-4 text-accent">admin_panel_settings</mat-icon>
          <h4 class="mt-2 text-white">Admin Portal</h4>
        </div>
        
        <mat-nav-list class="text-white">
          <a mat-list-item routerLink="/admin/dashboard" routerLinkActive="bg-primary text-white"><mat-icon class="me-3">dashboard</mat-icon> Dashboard</a>
          <a mat-list-item routerLink="/admin/categories" routerLinkActive="bg-primary text-white"><mat-icon class="me-3">category</mat-icon> Categories</a>
          <a mat-list-item routerLink="/admin/products" routerLinkActive="bg-primary text-white"><mat-icon class="me-3">restaurant_menu</mat-icon> Products</a>
          <a mat-list-item (click)="logout()" class="text-danger mt-5"><mat-icon class="me-3">logout</mat-icon> Exit Admin</a>
        </mat-nav-list>
      </mat-drawer>

      <mat-drawer-content class="bg-light">
        <mat-toolbar color="primary" class="shadow-sm">
          <span class="ms-auto fs-6">Logged in as Administrator</span>
        </mat-toolbar>
        <div class="p-4">
          <router-outlet></router-outlet>
        </div>
      </mat-drawer-content>
    </mat-drawer-container>
  `,
  styles: [`
    .admin-container { height: 100vh; }
    .admin-sidebar { width: 250px; }
    ::ng-deep .mat-mdc-nav-list .mdc-list-item__primary-text { color: inherit !important; }
  `]
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}