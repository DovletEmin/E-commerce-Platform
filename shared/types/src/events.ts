/**
 * Event types for inter-service communication
 */

export interface IEvent {
  eventId: string;
  eventType: string;
  timestamp: Date;
  version: string;
  payload: unknown;
}

// User Events
export interface UserCreatedEvent extends IEvent {
  eventType: 'USER_CREATED';
  payload: {
    userId: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export interface UserUpdatedEvent extends IEvent {
  eventType: 'USER_UPDATED';
  payload: {
    userId: string;
    changes: Record<string, unknown>;
  };
}

// Order Events
export interface OrderCreatedEvent extends IEvent {
  eventType: 'ORDER_CREATED';
  payload: {
    orderId: string;
    userId: string;
    items: Array<{ productId: string; quantity: number }>;
    totalAmount: number;
  };
}

export interface OrderStatusChangedEvent extends IEvent {
  eventType: 'ORDER_STATUS_CHANGED';
  payload: {
    orderId: string;
    previousStatus: string;
    newStatus: string;
    timestamp: Date;
  };
}

export interface OrderCancelledEvent extends IEvent {
  eventType: 'ORDER_CANCELLED';
  payload: {
    orderId: string;
    userId: string;
    reason?: string;
  };
}

// Payment Events
export interface PaymentProcessedEvent extends IEvent {
  eventType: 'PAYMENT_PROCESSED';
  payload: {
    paymentId: string;
    orderId: string;
    amount: number;
    status: string;
  };
}

export interface PaymentFailedEvent extends IEvent {
  eventType: 'PAYMENT_FAILED';
  payload: {
    paymentId: string;
    orderId: string;
    reason: string;
  };
}

export interface PaymentRefundedEvent extends IEvent {
  eventType: 'PAYMENT_REFUNDED';
  payload: {
    paymentId: string;
    orderId: string;
    amount: number;
  };
}

// Product Events
export interface ProductStockUpdatedEvent extends IEvent {
  eventType: 'PRODUCT_STOCK_UPDATED';
  payload: {
    productId: string;
    previousStock: number;
    newStock: number;
  };
}

export interface LowStockAlertEvent extends IEvent {
  eventType: 'LOW_STOCK_ALERT';
  payload: {
    productId: string;
    currentStock: number;
    threshold: number;
  };
}

export type DomainEvent =
  | UserCreatedEvent
  | UserUpdatedEvent
  | OrderCreatedEvent
  | OrderStatusChangedEvent
  | OrderCancelledEvent
  | PaymentProcessedEvent
  | PaymentFailedEvent
  | PaymentRefundedEvent
  | ProductStockUpdatedEvent
  | LowStockAlertEvent;
