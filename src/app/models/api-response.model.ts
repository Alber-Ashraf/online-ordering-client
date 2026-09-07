export interface ApiResponse<T> {
  Data: T;
  Succeeded: boolean;
  Message: string;
  StatusCode: number;
  Errors?: any;
}
