import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core'; // <-- Import CDR
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ProductService } from '../../../core/services/product.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductDto } from '../../../models/product.model';
import { AdminProductDialogComponent } from '../admin-product-dialog/admin-product-dialog.component';

// Import your new standalone widget!
import { ProductImagesComponent } from '../product-images/product-images.component';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, ProductImagesComponent, 
    MatButtonModule, MatIconModule, MatCardModule, 
    MatDialogModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="fw-bold mb-0">Manage Products</h2>
        <button mat-flat-button color="accent" (click)="openDialog()">
            <mat-icon>add</mat-icon> Add Product
        </button>
    </div>

    <mat-card class="shadow-sm mb-4">
        @if (isLoading()) {
        <div class="d-flex justify-content-center py-5"><mat-spinner diameter="40"></mat-spinner></div>
        } @else {
        <div class="table-responsive">
            <table mat-table [dataSource]="products" class="w-100">

                <ng-container matColumnDef="image">
                    <th mat-header-cell *matHeaderCellDef> Image </th>
                    <td mat-cell *matCellDef="let element">
                        <img [src]="element.PrimaryImageUrl || 'assets/images/burger-placeholder.jpg'" (error)="onImageError($event)" alt="img"
                            class="rounded my-2" style="width: 50px; height: 50px; object-fit: cover;">
                    </td>
                </ng-container>

                <ng-container matColumnDef="name">
                    <th mat-header-cell *matHeaderCellDef> Product Name </th>
                    <td mat-cell *matCellDef="let element" class="fw-bold"> {{element.Name}} </td>
                </ng-container>

                <ng-container matColumnDef="price">
                    <th mat-header-cell *matHeaderCellDef> Price </th>
                    <td mat-cell *matCellDef="let element" class="text-primary fw-bold"> \${{element.Price | number:'1.2-2'}} </td>
                </ng-container>

                <ng-container matColumnDef="stock">
                    <th mat-header-cell *matHeaderCellDef> Stock </th>
                    <td mat-cell *matCellDef="let element"> 
                        <span class="badge" [ngClass]="element.StockQuantity > 0 ? 'bg-secondary' : 'bg-danger'">
                            {{element.StockQuantity}}
                        </span>
                    </td>
                </ng-container>

                <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef> Status </th>
                    <td mat-cell *matCellDef="let element">
                        <span class="badge" [ngClass]="element.IsActive ? 'bg-success' : 'bg-warning text-dark'">
                            {{element.IsActive ? 'Active' : 'Inactive'}}
                        </span>
                    </td>
                </ng-container>

                <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef class="text-end"> Actions </th>
                    <td mat-cell *matCellDef="let element" class="text-end text-nowrap">
                        
                        <button mat-icon-button color="accent" (click)="manageImages(element)" title="Manage Images">
                            <mat-icon>photo_library</mat-icon>
                        </button>

                        <button mat-icon-button color="primary" (click)="openDialog(element)" title="Edit">
                            <mat-icon>edit</mat-icon>
                        </button>

                        <button mat-icon-button color="warn" (click)="deleteProduct(element.Id, element.Name)" title="Delete">
                            <mat-icon>delete</mat-icon>
                        </button>

                    </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
                    class="table-row-hover"
                    [class.bg-light]="selectedProductForImages?.Id === row.Id"></tr>
            </table>
        </div>
        }
    </mat-card>

    @if (selectedProductForImages) {
      <div class="mt-4 animate__animated animate__fadeIn">
        <div class="d-flex justify-content-between align-items-end mb-2 px-1">
           <div>
             <h3 class="fw-bold mb-0">Managing Images</h3>
             <p class="text-muted small mb-0">For: {{ selectedProductForImages.Name }}</p>
           </div>
           <button mat-button color="warn" (click)="closeImageManager()">
             <mat-icon>close</mat-icon> Close Editor
           </button>
        </div>
        
        <app-product-images [productId]="selectedProductForImages.Id"></app-product-images>
      </div>
    }
  `
})
export class AdminProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private notification = inject(NotificationService);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef); // <-- Inject CDR to fix the spinner bug

  products: ProductDto[] = [];
  isLoading = signal(true);
  displayedColumns: string[] = ['image', 'name', 'price', 'stock', 'status', 'actions'];

  // State for the Image Manager
  selectedProductForImages: ProductDto | null = null;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    
    this.productService.getProducts({}).subscribe({
      next: (res) => { 
        this.products = res.Data || []; 
        this.isLoading.set(false); 
        this.cdr.detectChanges(); // <-- Force redraw
      },
      error: () => {
        this.isLoading.set(false);
        this.cdr.detectChanges(); // <-- Force redraw
      }
    });
  }

    onImageError(event: Event): void {
      const imgElement = event.target as HTMLImageElement;
      imgElement.src = 'assets/images/food-placeholder.jpg'; 
    }

  openDialog(product?: ProductDto): void {
    const dialogRef = this.dialog.open(AdminProductDialogComponent, {
      width: '600px',
      data: { product },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadProducts(); 
    });
  }

  deleteProduct(id: number, name: string): void {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.notification.success('Product deleted.');
          
          if (this.selectedProductForImages?.Id === id) {
            this.selectedProductForImages = null;
          }
          
          this.loadProducts();
        },
        error: () => {
           this.cdr.detectChanges(); 
        }
      });
    }
  }

  // --- NEW IMAGE MANAGEMENT METHODS ---

  manageImages(product: ProductDto): void {
    this.selectedProductForImages = product;
    
    this.loadProducts(); 
  }

  closeImageManager(): void {
    this.selectedProductForImages = null;
    this.loadProducts(); 
  }
}