import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <footer class="bg-dark text-white py-3 mt-auto" dir="ltr">
      
      <div class="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
        
        <div class="d-flex align-items-center">
          <mat-icon class="text-warning me-2">restaurant_menu</mat-icon>
          <span class="fw-bold fs-6 me-2">FoodieExpress</span>
          <span class="text-muted small border-start border-secondary ps-2">&copy; 2026. All rights reserved.</span>
        </div>

        <div class="d-flex align-items-center text-light">
          <mat-icon class="text-muted me-2" style="font-size: 20px; width: 20px; height: 20px;">phone</mat-icon>
          <span class="fs-6 mb-0" style="letter-spacing: 0.5px;">0122 834 2430</span>
        </div>

        <div class="d-flex align-items-center">
          <a mat-icon-button color="primary" href="https://www.linkedin.com/in/alber-ashraf-042531216/" target="_blank" title="LinkedIn">
            <mat-icon>link</mat-icon> 
          </a>
          <a mat-icon-button color="primary" href="mailto:alber.ashraf.r@gmail.com" title="Email Us">
            <mat-icon>email</mat-icon>
          </a>
        </div>

      </div>
    </footer>
  `,
  styles: [`
    footer {
      border-top: 3px solid #ffc107;
    }
  `]
})
export class FooterComponent {}