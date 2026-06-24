import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider'; 

import { TranslateModule } from '@ngx-translate/core'; 

import { AuthService } from '../../core/services/auth.service';
import { TranslationService } from '../../core/services/translation.service';
import { CartService } from '../../core/services/cart.service'; 

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule, RouterModule, TranslateModule, 
    MatToolbarModule, MatButtonModule, MatIconModule, MatBadgeModule, MatMenuModule, MatDividerModule
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  public authService = inject(AuthService);
  public translationService = inject(TranslationService); 
  public cartService = inject(CartService); // FIX: Exposed to HTML for the cart badge
  private router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  toggleLanguage(): void {
    const currentLang = this.translationService.getCurrentLang();
    const nextLang = currentLang === 'en' ? 'ar' : 'en';
    this.translationService.setLanguage(nextLang); 
  }
}