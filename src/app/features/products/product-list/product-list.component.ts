import { Component, OnInit, DestroyRef, inject, signal, ChangeDetectorRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, startWith, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { CartService } from '../../../core/services/cart.service';
import { ProductDto } from '../../../models/product.model';
import { CategoryDto } from '../../../models/category.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, 
    MatButtonModule, MatInputModule, MatSelectModule, MatIconModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="menu-header text-center text-white py-5 mb-4">
      <h1 class="display-4 fw-bold mb-0 text-shadow">Our Menu</h1>
    </div>

    <div class="container-fluid px-4 pb-5">
      <div class="row g-4">
        
        <div class="col-12 col-md-4 col-lg-3">
          <mat-card class="shadow-sm border-0 sticky-filter">
            <mat-card-header class="pb-2 border-bottom">
              <mat-card-title class="fs-5 d-flex align-items-center">
                <mat-icon class="me-2 text-primary">filter_list</mat-icon> Filters
              </mat-card-title>
            </mat-card-header>

            <mat-card-content class="pt-4">
              <form [formGroup]="filterForm" class="d-flex flex-column gap-2">
                
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Search Menu...</mat-label>
                  <input matInput formControlName="SearchTerm" placeholder="e.g. Burger">
                  <mat-icon matSuffix class="text-muted">search</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Category</mat-label>
                  <mat-select formControlName="CategoryId">
                    <mat-option [value]="null">All Categories</mat-option>
                    @for (category of categories; track category.Id) {
                      <mat-option [value]="category.Id">{{ category.Name }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>

                <div class="row g-2">
                  <div class="col-6">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Min Price ($)</mat-label>
                      <input matInput type="number" formControlName="MinPrice" min="0">
                    </mat-form-field>
                  </div>
                  <div class="col-6">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Max Price ($)</mat-label>
                      <input matInput type="number" formControlName="MaxPrice" min="0">
                    </mat-form-field>
                  </div>
                </div>

                <button mat-stroked-button color="warn" class="mt-2 w-100 py-2" (click)="resetFilters()">
                  <mat-icon>refresh</mat-icon> Reset Filters
                </button>
              </form>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="col-12 col-md-8 col-lg-9">
          
          @if (isLoading()) {
            <div class="d-flex justify-content-center py-5"><mat-spinner diameter="50" color="accent"></mat-spinner></div>
          }

          @for (group of groupedProducts; track group.categoryName) {
            <div class="category-group mb-5 animate__animated animate__fadeIn">
              
              <div class="d-flex align-items-center mb-4">
                <h3 class="fw-bold mb-0 text-primary fs-3">{{ group.categoryName }}</h3>
                <div class="flex-grow-1 border-bottom ms-3 opacity-25" style="border-bottom-width: 2px !important;"></div>
              </div>

              <div class="row g-4">
                @for (product of group.products; track product.Id) {
                  <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
                    <mat-card class="product-card h-100 d-flex flex-column border-0 overflow-hidden shadow-sm">
                        <div class="product-img-wrapper position-relative">
                          <img mat-card-image [src]="product.PrimaryImageUrl || 'assets/images/burger-placeholder.jpg'" 
                               (error)="onImageError($event)" alt="{{product.Name}}" class="product-img">
                          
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
                                <span class="ms-1">{{ product.StockQuantity < 1 ? 'Sold Out' : 'Add to Cart' }}</span>
                            </button>
                        </mat-card-actions>
                    </mat-card>
                  </div>
                }
              </div>
            </div>
          }

          @if (!isLoading() && groupedProducts.length === 0) {
            <div class="text-center py-5 text-muted bg-white rounded-4 shadow-sm border">
               <mat-icon style="font-size: 64px; width: 64px; height: 64px; opacity: 0.3;">search_off</mat-icon>
               <h3 class="mt-3 fw-bold">No products found</h3>
               <p>Try adjusting your search or filters.</p>
               <button mat-button color="primary" (click)="resetFilters()">Clear Filters</button>
            </div>
          }

        </div>
      </div>
    </div>
  `,
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private snackBar = inject(MatSnackBar);
  private categoryService = inject(CategoryService);
  private cartService = inject(CartService);
  private destroyRef = inject(DestroyRef); 
  private cdr = inject(ChangeDetectorRef); // <-- Added to prevent UI freezing

  products: ProductDto[] = [];
  groupedProducts: { categoryName: string, products: ProductDto[] }[] = []; // <-- Added for grouped UI
  categories: CategoryDto[] = [];
  
  isLoading = signal(true); 

  filterForm: FormGroup = this.fb.group({
    SearchTerm: [''],
    CategoryId: [null],
    MinPrice: [null],
    MaxPrice: [null]
  });

  ngOnInit(): void {
    this.loadCategories();
    this.initializeFiltersFromUrl();
    this.setupReactiveFiltering();
  }

  private loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (res) => {
        this.categories = res?.Data?.filter((c: any) => c.IsActive) || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.categories = [];
        this.cdr.detectChanges();
      }
    });
  }

  private initializeFiltersFromUrl(): void {
    const categoryId = this.route.snapshot.queryParamMap.get('categoryId');
    if (categoryId) {
      this.filterForm.patchValue({ CategoryId: Number(categoryId) }, { emitEvent: false });
    }
  }

  private setupReactiveFiltering(): void {
    this.filterForm.valueChanges.pipe(
      startWith(this.filterForm.value),
      debounceTime(400),
      distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
      switchMap(filters => {
        this.isLoading.set(true);
        this.cdr.detectChanges();
        
        return this.productService.getProducts(filters).pipe(
          catchError((error: any) => {
            console.error('API Error:', error);
            this.snackBar.open('Failed to load products.', 'Close', { duration: 3000 });
            return of({ Data: [] } as any); 
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef) 
    ).subscribe({
      next: (response) => {
        this.products = response?.Data || []; 
        
        const groupedMap = this.products.reduce((acc: any, product: any) => {
          const catName = product.CategoryName || 'Other Items'; 
          if (!acc[catName]) acc[catName] = [];
          acc[catName].push(product);
          return acc;
        }, {});

        this.groupedProducts = Object.keys(groupedMap).map(key => ({
          categoryName: key,
          products: groupedMap[key] 
        }));

        this.isLoading.set(false);
        this.cdr.detectChanges(); 
      }
    });
  }

  resetFilters(): void {
    this.filterForm.reset();
  }

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/images/food-placeholder.jpg'; 
  }

  addToCart(productId: number): void {
    const payload = { ProductId: productId, Quantity: 1 };
    this.cartService.addToCart(payload).subscribe({
      next: () => {
        this.snackBar.open('Item added to cart!', 'View Cart', { 
          duration: 3000, horizontalPosition: 'end', verticalPosition: 'bottom', panelClass: ['success-snackbar'] 
        });
      },
      error: (err: any) => {
        console.error('Cart Error:', err);
        this.snackBar.open('Could not add item to cart.', 'Close', { duration: 4000 });
      }
    });
  }
}