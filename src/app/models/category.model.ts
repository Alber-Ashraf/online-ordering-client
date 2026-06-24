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

export interface ApiResponse<T> {
  Data: T;
  Succeeded: boolean;
  Message: string;
  StatusCode: number;
  Errors?: any;
}