import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule],
  templateUrl: './cart-page.component.html',
  styleUrls: ['./cart-page.component.scss']
})
export class CartPageComponent implements OnInit {
  public cartService = inject(CartService);
  isLoading = true;

  ngOnInit(): void {
    this.cartService.getCart().subscribe({
      next: () => this.isLoading = false,
      error: () => this.isLoading = false
    });
  }

  updateQuantity(itemId: number, currentQuantity: number, change: number): void {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return; 
    
    this.isLoading = true;
    this.cartService.updateQuantity(itemId, { Quantity: newQuantity }).subscribe({
      next: () => this.isLoading = false,
      error: () => this.isLoading = false
    });
  }

  removeItem(itemId: number): void {
    this.isLoading = true;
    this.cartService.removeItem(itemId).subscribe({
      next: () => this.isLoading = false,
      error: () => this.isLoading = false
    });
  }

  clearCart(): void {
    if(confirm('Are you sure you want to clear your entire cart?')) {
      this.isLoading = true;
      this.cartService.clearCart().subscribe({
        next: () => this.isLoading = false,
        error: () => this.isLoading = false
      });
    }
  }
}