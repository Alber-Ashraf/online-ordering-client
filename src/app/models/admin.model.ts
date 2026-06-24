import { OrderStatus } from './order.model';

export interface DashboardStatisticsDto {
  TotalSales: number;
  TotalOrders: number;
  TotalUsers: number;
  TotalProducts: number;
}

export interface ChangeOrderStatusCommand {
  OrderId: number;
  NewStatus: OrderStatus;
}