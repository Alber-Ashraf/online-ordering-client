import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CategoryService } from '../../../../core/services/category.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CategoryDto } from '../../../../models/category.model';

@Component({
  selector: 'app-category-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, 
    MatInputModule, MatButtonModule, MatSlideToggleModule, MatProgressSpinnerModule
  ],
  templateUrl: './category-dialog.component.html'
})
export class CategoryDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private notification = inject(NotificationService);

  categoryForm: FormGroup;
  isEditMode = false;
  isSubmitting = signal(false); // Upgraded to Signal

  constructor(
    public dialogRef: MatDialogRef<CategoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { category?: CategoryDto }
  ) {
    this.isEditMode = !!data?.category;
    
    this.categoryForm = this.fb.group({
      Name: ['', [Validators.required]],
      Description: ['', [Validators.required]],
      ImageUrl: [''],
      IsActive: [true]
    });
  }

  ngOnInit(): void {
    if (this.isEditMode && this.data.category) {
      // FIX: Read PascalCase from the DTO
      this.categoryForm.patchValue({
        Name: this.data.category.Name,
        Description: this.data.category.Description,
        ImageUrl: this.data.category.ImageUrl,
        IsActive: this.data.category.IsActive
      });
    }
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) return;
    this.isSubmitting.set(true);

    if (this.isEditMode && this.data?.category?.Id) {
      // FIX: Read Capital Id
      const payload = { Id: this.data.category.Id, ...this.categoryForm.value };
      this.categoryService.updateCategory(this.data.category.Id, payload).subscribe({
        next: () => this.handleSuccess('Category updated successfully'),
        error: () => this.isSubmitting.set(false)
      });
    } else {
      const payload = this.categoryForm.value;
      this.categoryService.createCategory(payload).subscribe({
        next: () => this.handleSuccess('Category created successfully'),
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