export interface CategoryDto {
  Id: number;
  Name: string;
  Description: string;
  ImageUrl?: string;
  IsActive: boolean;
}

export interface CreateCategoryDto {
  Name: string;
  Description: string;
  ImageUrl?: string;
}

export interface UpdateCategoryDto {
  Id: number;
  Name: string;
  Description: string;
  ImageUrl?: string;
  IsActive: boolean;
}

// Re-export from shared model for backwards compatibility
export type { ApiResponse } from './api-response.model';