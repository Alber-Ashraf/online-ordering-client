import { Component, Input, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ProductService } from '../../../core/services/product.service';
import { ProductImageDto } from '../../../models/product.model';

@Component({
  selector: 'app-product-images',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, 
    MatCardModule, MatButtonModule, MatIconModule, 
    MatProgressSpinnerModule, MatInputModule, MatCheckboxModule
  ],
  template: `
    <mat-card class="shadow-sm mt-4 border-0">
      <mat-card-header class="border-bottom pb-3 mb-3">
        <mat-card-title class="fs-5">Product Images</mat-card-title>
      </mat-card-header>

      <mat-card-content>
        <form [formGroup]="imageForm" (ngSubmit)="addImage()" class="d-flex gap-3 align-items-start mb-4 bg-light p-3 rounded">
          <mat-form-field appearance="outline" class="flex-grow-1 mb-0">
            <mat-label>Image URL</mat-label>
            <input matInput formControlName="ImageUrl" placeholder="https://example.com/image.jpg">
            <mat-error *ngIf="imageForm.get('ImageUrl')?.invalid">Valid URL is required</mat-error>
          </mat-form-field>

          <mat-checkbox formControlName="IsPrimary" class="mt-2" color="primary">Set as Primary</mat-checkbox>

          <button mat-flat-button color="primary" type="submit" class="mt-1" [disabled]="imageForm.invalid || isProcessing()">
            <mat-icon>add_photo_alternate</mat-icon> Add Image
          </button>
        </form>

        @if (isLoading()) {
          <div class="d-flex justify-content-center py-4"><mat-spinner diameter="40"></mat-spinner></div>
        } @else {
          
          @if (images.length === 0) {
            <p class="text-muted text-center py-3">No images uploaded for this product yet.</p>
          }

          <div class="row g-3">
            @for (img of images; track img.Id) {
              <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <mat-card class="h-100 position-relative overflow-hidden border" [class.border-primary]="img.IsPrimary">
                  
                  @if (img.IsPrimary) {
                    <div class="position-absolute top-0 start-0 bg-primary text-white px-2 py-1 small rounded-bottom-end shadow-sm z-2">
                      <mat-icon style="font-size: 14px; width: 14px; height: 14px;">star</mat-icon> Primary
                    </div>
                  }

                  <img mat-card-image [src]="img.ImageUrl" alt="Product image" style="height: 180px; object-fit: cover;">
                  
                  <mat-card-actions class="d-flex justify-content-between bg-light mt-auto">
                    <button mat-button color="primary" 
                            (click)="setPrimary(img.Id)" 
                            [disabled]="img.IsPrimary || isProcessing()">
                      {{ img.IsPrimary ? 'Primary' : 'Make Primary' }}
                    </button>
                    
                    <button mat-icon-button color="warn" 
                            (click)="deleteImage(img.Id)" 
                            [disabled]="isProcessing()">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </mat-card-actions>

                </mat-card>
              </div>
            }
          </div>
        }
      </mat-card-content>
    </mat-card>
  `
})
export class ProductImagesComponent implements OnInit {
  @Input() productId!: number; // Passed in from the parent component

  private productService = inject(ProductService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  isLoading = signal(true);
  isProcessing = signal(false);
  images: ProductImageDto[] = [];

  imageForm: FormGroup = this.fb.group({
    ImageUrl: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    IsPrimary: [false]
  });

  ngOnInit(): void {
    if (this.productId) {
      this.loadImages();
    }
  }

  loadImages(): void {
    this.isLoading.set(true);
    this.productService.getProductImages(this.productId).subscribe({
      next: (res) => {
        this.images = res.Data || [];
        this.isLoading.set(false);
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading.set(false);
        this.snackBar.open('Failed to load images', 'Close', { duration: 3000 });
        this.cdr.detectChanges();
      }
    });
  }

  addImage(): void {
    if (this.imageForm.invalid) return;

    this.isProcessing.set(true);
    const payload = {
      ProductId: this.productId,
      ImageUrl: this.imageForm.value.ImageUrl,
      IsPrimary: this.imageForm.value.IsPrimary
    };

    this.productService.addProductImage(this.productId, payload).subscribe({
      next: () => {
        this.snackBar.open('Image added successfully!', 'Close', { duration: 2000 });
        this.imageForm.reset({ IsPrimary: false }); // Reset form
        this.loadImages(); // Refresh the grid
        this.isProcessing.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to add image', 'Close', { duration: 3000 });
        this.isProcessing.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  setPrimary(imageId: number): void {
    this.isProcessing.set(true);
    this.productService.setPrimaryImage(this.productId, imageId).subscribe({
      next: () => {
        this.snackBar.open('Primary image updated!', 'Close', { duration: 2000 });
        this.loadImages(); // Refresh to show new primary badge
        this.isProcessing.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to update primary image', 'Close', { duration: 3000 });
        this.isProcessing.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  deleteImage(imageId: number): void {
    if (!confirm('Are you sure you want to delete this image?')) return;

    this.isProcessing.set(true);
    this.productService.deleteProductImage(this.productId, imageId).subscribe({
      next: () => {
        this.snackBar.open('Image deleted!', 'Close', { duration: 2000 });
        this.loadImages(); // Refresh the grid
        this.isProcessing.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to delete image', 'Close', { duration: 3000 });
        this.isProcessing.set(false);
        this.cdr.detectChanges();
      }
    });
  }
}