export interface CartItemDto {
  Id: number;           
  ProductId: number;
  ProductName: string;
  ProductImageUrl?: string;
  UnitPrice: number;
  Quantity: number;
  TotalPrice: number;
}

export interface CartDto {
  Id: number;
  ApplicationUserId: string;
  TotalCartValue: number;
  Items: CartItemDto[];
}

export interface AddToCartDto {
  ProductId: number;
  Quantity: number;
}

export interface UpdateCartItemDto {
  Quantity: number;
}