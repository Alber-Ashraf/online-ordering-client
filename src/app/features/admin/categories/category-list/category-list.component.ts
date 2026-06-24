import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CategoryService } from '../../../../core/services/category.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CategoryDto } from '../../../../models/category.model';
import { CategoryDialogComponent } from '../category-dialog/category-dialog.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatCardModule, MatDialogModule, MatProgressSpinnerModule],
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss']
})
export class CategoryListComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private notification = inject(NotificationService);
  private dialog = inject(MatDialog);

  categories: CategoryDto[] = [];
  isLoading = signal(true); // Upgraded to signal
  displayedColumns: string[] = ['id', 'image', 'name', 'status', 'actions'];

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading.set(true);
    this.categoryService.getAllCategories().subscribe({
      // FIX: Read Capital Data
      next: (res) => { this.categories = res.Data || []; this.isLoading.set(false); },
      error: () => this.isLoading.set(false)
    });
  }

  openDialog(category?: CategoryDto): void {
    const dialogRef = this.dialog.open(CategoryDialogComponent, {
      width: '500px',
      data: { category },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadCategories(); 
    });
  }

onImageError(event: Event): void {
      const imgElement = event.target as HTMLImageElement;
      imgElement.src = 'assets/images/food-placeholder.jpg'; 
    }

  deleteCategory(id: number, name: string): void {
    if (confirm(`Are you sure you want to delete ${name}? This cannot be undone.`)) {
      this.categoryService.deleteCategory(id).subscribe({
        next: () => {
          this.notification.success('Category deleted.');
          this.loadCategories();
        }
      });
    }
  }
}