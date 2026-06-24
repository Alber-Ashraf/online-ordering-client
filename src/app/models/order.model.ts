export enum PaymentMethod {
  CashOnDelivery = 1,
  OnlineCard = 2
}

export enum OrderStatus {
  Pending = 1,
  Confirmed = 2,
  Preparing = 3,
  OutForDelivery = 4,
  Delivered = 5,
  Cancelled = 6
}

export interface CreateOrderDto {
  ShippingAddress: string;
  PaymentMethod: PaymentMethod;
}

export interface OrderItemDto {
  Id: number;
  ProductId: number;
  ProductName: string;
  ProductImageUrl?: string;
  UnitPrice: number;
  Quantity: number;
  TotalPrice: number;
}

export interface OrderDto {
  Id: number;
  ApplicationUserId: string;
  OrderDate: string;
  TotalAmount: number;
  Status: OrderStatus;
  StatusName: string;
  PaymentMethod: PaymentMethod;
  PaymentMethodName: string;
  ShippingAddress: string;
  OrderItems: OrderItemDto[];
  PaymentUrl?: string;
}