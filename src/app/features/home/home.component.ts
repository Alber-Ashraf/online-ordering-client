import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, RouterModule, TranslateModule, 
    MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  template: `
    <section class="hero-section text-center text-white d-flex align-items-center justify-content-center flex-column px-3">
      <div class="hero-content z-2">
        <h1 class="display-3 fw-bolder mb-3 text-shadow">{{ 'HOME.HERO_TITLE' | translate }}</h1>
        <p class="lead mb-5 fs-4 text-shadow-sm">{{ 'HOME.HERO_SUBTITLE' | translate }}</p>
        <button mat-raised-button color="primary" class="hero-btn px-5 py-4 fs-5 rounded-pill shadow-lg" routerLink="/menu">
          <mat-icon class="me-2">restaurant_menu</mat-icon>
          {{ 'HOME.ORDER_NOW' | translate }}
        </button>
      </div>
      <div class="hero-overlay"></div>
    </section>

    <section class="container py-5 mt-4">
      <div class="text-center mb-5">
        <h2 class="display-6 fw-bold section-title">{{ 'HOME.EXPLORE_MENU' | translate }}</h2>
        <p class="text-muted fs-5">{{ 'HOME.CATEGORIES_SUBTITLE' | translate }}</p>
      </div>

      @if (isLoading()) {
        <div class="d-flex justify-content-center py-5"><mat-spinner diameter="50" color="accent"></mat-spinner></div>
      }

      <div class="row g-4">
        @for (category of categories; track category.Id) {
          <div class="col-12 col-sm-6 col-md-4 col-lg-3">
            <mat-card class="category-card h-100 cursor-pointer overflow-hidden border-0 shadow-sm" [routerLink]="['/menu']" [queryParams]="{ categoryId: category.Id }">
              <div class="card-img-wrapper">
                <img mat-card-image [src]="category.ImageUrl || 'assets/images/placeholder.jpg'" (error)="onImageError($event)" alt="{{category.Name}}" class="category-img">
              </div>
              <mat-card-content class="text-center pt-4 pb-3">
                <mat-card-title class="fs-5 fw-bold mb-2">{{ category.Name }}</mat-card-title>
                <p class="text-muted small mb-0 px-2 line-clamp-2">{{ category.Description }}</p>
              </mat-card-content>
            </mat-card>
          </div>
        }
      </div>
    </section>

    <section class="container py-5 mb-5 border-top border-opacity-10">
      <div class="text-center mb-5 mt-3">
        <h2 class="display-6 fw-bold section-title">{{ 'HOME.FEATURED_DISHES' | translate }}</h2>
        <p class="text-muted fs-5">{{ 'HOME.FEATURED_SUBTITLE' | translate }}</p>
      </div>

      @if (isLoadingProducts()) {
        <div class="d-flex justify-content-center py-5"><mat-spinner diameter="50" color="accent"></mat-spinner></div>
      }

      @for (group of groupedProducts; track group.categoryName) {
        <div class="category-group mb-5 animate__animated animate__fadeInUp">
          
          <div class="d-flex align-items-center mb-4">
            <h3 class="fw-bold mb-0 text-primary fs-3">{{ group.categoryName }}</h3>
            <div class="flex-grow-1 border-bottom ms-3 opacity-25" style="border-bottom-width: 2px !important;"></div>
          </div>

          <div class="row g-4">
            @for (product of group.products; track product.Id) {
              <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
                <mat-card class="product-card h-100 d-flex flex-column border-0 overflow-hidden shadow-sm">
                    <div class="product-img-wrapper position-relative">
                      <img mat-card-image [src]="product.PrimaryImageUrl || 'assets/images/burger-placeholder.jpg'" (error)="onImageError($event)" alt="{{product.Name}}" class="product-img">
                      
                      <div class="price-badge fw-bold shadow-sm">
                        \${{ product.Price | number:'1.2-2' }}
                      </div>
                    </div>

                    <mat-card-content class="flex-grow-1 pt-4 px-3">
                        <mat-card-title class="fs-5 fw-bold mb-2 line-clamp-1" [title]="product.Name">{{ product.Name }}</mat-card-title>
                        <p class="text-muted small line-clamp-2" [title]="product.Description">{{ product.Description }}</p>
                    </mat-card-content>

                    <mat-card-actions class="p-3 pt-0 mt-auto">
                        <button mat-flat-button color="accent" class="w-100 py-2 rounded-3 add-to-cart-btn" 
                                [disabled]="product.StockQuantity < 1"
                                (click)="addToCart(product.Id)">
                            <mat-icon>add_shopping_cart</mat-icon> 
                            <span class="ms-1">{{ product.StockQuantity < 1 ? 'Sold Out' : ('COMMON.ADD_TO_CART' | translate) }}</span>
                        </button>
                    </mat-card-actions>
                </mat-card>
              </div>
            }
          </div>
        </div>
      }
      
      @if (!isLoadingProducts() && groupedProducts.length === 0) {
        <div class="text-center py-5 text-muted">
           <mat-icon style="font-size: 64px; width: 64px; height: 64px; opacity: 0.5;">restaurant</mat-icon>
           <h3 class="mt-3">No products available at the moment.</h3>
        </div>
      }

      <div class="text-center mt-5 pt-3">
         <button mat-stroked-button color="primary" class="px-5 py-4 fs-5 rounded-pill view-all-btn" routerLink="/menu">
            {{ 'HOME.VIEW_FULL_MENU' | translate }} <mat-icon class="ms-2">arrow_forward</mat-icon>
         </button>
      </div>
    </section>
  `,
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);
  
  public isLoading = signal(true); 
  public isLoadingProducts = signal(true); 
  
  public categories: any[] = [];
  public groupedProducts: { categoryName: string, products: any[] }[] = [];

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  private loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (response) => {
        this.categories = response?.Data?.filter((c: any) => c.IsActive) || [];
        this.isLoading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Home Page Categories Error:", err);
        this.isLoading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  private loadProducts(): void {
    this.productService.getProducts({}).subscribe({
      next: (response) => {
        const allProducts = response?.Data || [];

        // Safe grouping logic
        const groupedMap = allProducts.reduce((acc: any, product: any) => {
          // If product is inactive, skip it entirely
          if (!product.IsActive) return acc;

          // Safely grab the category name, fallback if null/undefined
          const catName = product.CategoryName || 'Other Delicious Items'; 
          
          if (!acc[catName]) {
            acc[catName] = [];
          }
          acc[catName].push(product);
          return acc;
        }, {});

        // Convert the map object to an array for Angular @for loop
        this.groupedProducts = Object.keys(groupedMap).map(key => ({
          categoryName: key,
          products: groupedMap[key] 
        }));

        this.isLoadingProducts.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Home Page Products Error:", err);
        this.isLoadingProducts.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/images/placeholder.jpg'; // Ensure this matches your actual placeholder file name
  }

  addToCart(productId: number): void {
    const payload = { ProductId: productId, Quantity: 1 };
    this.cartService.addToCart(payload).subscribe({
      next: () => {
        this.snackBar.open('Item added to cart!', 'View Cart', { 
          duration: 3000,
          horizontalPosition: 'end',
          verticalPosition: 'bottom',
          panelClass: ['success-snackbar']
        });
      },
      error: (err: any) => {
        console.error('Cart Error:', err);
        this.snackBar.open('Could not add item to cart.', 'Close', { duration: 4000 });
      }
    });
  }
}