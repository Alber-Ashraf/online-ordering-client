import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductDto, CreateProductDto, UpdateProductDto, ProductFilterParams } from '../../models/product.model';
import { ApiResponse } from '../../models/category.model'; // Make sure this path is correct!
import { ProductImageDto, AddProductImageDto } from '../../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/Products`;

  // 1. GET ALL (with filters)
  getProducts(filters: ProductFilterParams): Observable<ApiResponse<ProductDto[]>> {
    let params = new HttpParams();

    if (filters.SearchTerm) params = params.set('SearchTerm', filters.SearchTerm);
    if (filters.CategoryId) params = params.set('CategoryId', filters.CategoryId.toString());
    if (filters.MinPrice) params = params.set('MinPrice', filters.MinPrice.toString());
    if (filters.MaxPrice) params = params.set('MaxPrice', filters.MaxPrice.toString());

    return this.http.get<ApiResponse<ProductDto[]>>(this.baseUrl, { params });
  }

  // 2. GET BY ID
  getProductById(id: number): Observable<ApiResponse<ProductDto>> {
    return this.http.get<ApiResponse<ProductDto>>(`${this.baseUrl}/${id}`);
  }

  // 3. CREATE
  createProduct(payload: CreateProductDto): Observable<ApiResponse<ProductDto>> {
    return this.http.post<ApiResponse<ProductDto>>(this.baseUrl, payload);
  }

  // 4. UPDATE
  updateProduct(id: number, payload: UpdateProductDto): Observable<ApiResponse<ProductDto>> {
    return this.http.put<ApiResponse<ProductDto>>(`${this.baseUrl}/${id}`, payload);
  }

  // 5. DELETE
  deleteProduct(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/${id}`);
  }

  getProductImages(productId: number): Observable<ApiResponse<ProductImageDto[]>> {
    return this.http.get<ApiResponse<ProductImageDto[]>>(`${this.baseUrl}/${productId}/images`);
  }

  addProductImage(productId: number, payload: AddProductImageDto): Observable<ApiResponse<ProductImageDto>> {
    return this.http.post<ApiResponse<ProductImageDto>>(`${this.baseUrl}/${productId}/images`, payload);
  }

  setPrimaryImage(productId: number, imageId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/${productId}/images/${imageId}/set-primary`, {});
  }

  deleteProductImage(productId: number, imageId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${productId}/images/${imageId}`);
  }
}