/**
 * Order domain types and interfaces
 */

export interface IOrder {
  id: string;
  userId: string;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  billingAddress: IShippingAddress;
  status: OrderStatus;
  totalAmount: number;
  subtotal: number;
  tax: number;
  shippingCost: number;
  paymentId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  total: number;
}

export interface IShippingAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export interface CreateOrderDTO {
  userId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  shippingAddress: IShippingAddress;
  billingAddress?: IShippingAddress;
  notes?: string;
}

export interface UpdateOrderStatusDTO {
  orderId: string;
  status: OrderStatus;
  notes?: string;
}
