export interface ProductDto {
  Id: number;
  CategoryId: number;
  CategoryName: string;
  Name: string;
  Description: string;
  Price: number;
  StockQuantity: number;
  IsActive: boolean;
  PrimaryImageUrl?: string; 
  Images?: ProductImageDto[]; 
}

export interface CreateProductDto {
  CategoryId: number;
  Name: string;
  Description: string;
  Price: number;
  StockQuantity: number;
}

export interface UpdateProductDto {
  Id: number;
  CategoryId: number;
  Name: string;
  Description: string;
  Price: number;
  StockQuantity: number;
  IsActive: boolean;
}

export interface ProductFilterParams {
  SearchTerm?: string;
  CategoryId?: number;
  MinPrice?: number;
  MaxPrice?: number;
}

export interface ProductImageDto {
  Id: number;
  ProductId: number;
  ImageUrl: string;
  IsPrimary: boolean;
}

export interface AddProductImageDto {
  ProductId: number;
  ImageUrl: string;
  IsPrimary: boolean;
}