import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductDto } from '../../../models/product.model';
import { CategoryDto } from '../../../models/category.model';

@Component({
  selector: 'app-admin-product-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, 
    MatInputModule, MatSelectModule, MatButtonModule, MatSlideToggleModule, MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title class="fw-bold m-0">{{ isEditMode ? 'Edit Product' : 'Add New Product' }}</h2>

    <mat-dialog-content class="pt-4">
        <form [formGroup]="productForm" class="d-flex flex-column">

            <mat-form-field appearance="outline" class="mb-2">
                <mat-label>Product Name</mat-label>
                <input matInput formControlName="Name" placeholder="e.g. Classic Burger">
            </mat-form-field>

            <mat-form-field appearance="outline" class="mb-2">
                <mat-label>Category</mat-label>
                <mat-select formControlName="CategoryId">
                    @for (cat of categories; track cat.Id) {
                        <mat-option [value]="cat.Id">{{ cat.Name }}</mat-option>
                    }
                </mat-select>
            </mat-form-field>

            <div class="row">
                <div class="col-6">
                    <mat-form-field appearance="outline" class="w-100 mb-2">
                        <mat-label>Price ($)</mat-label>
                        <input matInput type="number" formControlName="Price" min="0">
                    </mat-form-field>
                </div>
                <div class="col-6">
                    <mat-form-field appearance="outline" class="w-100 mb-2">
                        <mat-label>Stock Quantity</mat-label>
                        <input matInput type="number" formControlName="StockQuantity" min="0">
                    </mat-form-field>
                </div>
            </div>

            <mat-form-field appearance="outline" class="mb-2">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="Description" rows="2"></textarea>
            </mat-form-field>

            <mat-form-field appearance="outline" class="mb-2">
                <mat-label>Image URL</mat-label>
                <input matInput formControlName="PrimaryImageUrl" placeholder="https://...">
            </mat-form-field>

            @if (isEditMode) {
                <mat-slide-toggle formControlName="IsActive" color="primary" class="mt-2">
                    Product is Active
                </mat-slide-toggle>
            }
        </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end" class="pb-3 pe-4">
        <button mat-button mat-dialog-close [disabled]="isSubmitting()">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="productForm.invalid || isSubmitting()">
            @if (isSubmitting()) { <mat-spinner diameter="20" class="d-inline-block me-2"></mat-spinner> }
            {{ isEditMode ? 'Update' : 'Create' }}
        </button>
    </mat-dialog-actions>
  `
})
export class AdminProductDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private notification = inject(NotificationService);

  productForm: FormGroup;
  isEditMode = false;
  isSubmitting = signal(false);
  categories: CategoryDto[] = [];

  constructor(
    public dialogRef: MatDialogRef<AdminProductDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { product?: ProductDto }
  ) {
    this.isEditMode = !!data?.product?.Id;
    
    this.productForm = this.fb.group({
      Name: ['', [Validators.required]],
      CategoryId: [null, [Validators.required]],
      Description: ['', [Validators.required]],
      Price: [0, [Validators.required, Validators.min(0)]],
      StockQuantity: [0, [Validators.required, Validators.min(0)]],
      PrimaryImageUrl: [''],
      IsActive: [true]
    });
  }

  ngOnInit(): void {
    // Load categories for the dropdown
    this.categoryService.getAllCategories().subscribe(res => {
      this.categories = res.Data || [];
    });

    if (this.isEditMode && this.data.product) {
      this.productForm.patchValue({
        Name: this.data.product.Name,
        CategoryId: this.data.product.CategoryId,
        Description: this.data.product.Description,
        Price: this.data.product.Price,
        StockQuantity: this.data.product.StockQuantity,
        PrimaryImageUrl: this.data.product.PrimaryImageUrl,
        IsActive: this.data.product.IsActive
      });
    }
  }

  onSubmit(): void {
    if (this.productForm.invalid) return;
    this.isSubmitting.set(true);

    if (this.isEditMode && this.data.product?.Id) {
      const payload = { Id: this.data.product.Id, ...this.productForm.value };
      this.productService.updateProduct(this.data.product.Id, payload).subscribe({
        next: () => this.handleSuccess('Product updated successfully'),
        error: () => this.isSubmitting.set(false)
      });
    } else {
      this.productService.createProduct(this.productForm.value).subscribe({
        next: () => this.handleSuccess('Product created successfully'),
        error: () => this.isSubmitting.set(false)
      });
    }
  }

  private handleSuccess(msg: string): void {
    this.notification.success(msg);
    this.isSubmitting.set(false);
    this.dialogRef.close(true);
  }
}