/**
 * Domain Layer - Order State Interface
 * Implements State Pattern for order status management
 * Each state defines its own behavior and valid transitions
 */

import { Order } from '../entities/Order';

/**
 * Abstract State Interface
 * Defines the contract that all concrete states must implement
 */
export interface IOrderState {
  /**
   * Get the status name
   */
  getStatus(): OrderStatus;

  /**
   * Attempt to confirm the order
   */
  confirm(order: Order): void;

  /**
   * Attempt to process the order
   */
  process(order: Order): void;

  /**
   * Attempt to ship the order
   */
  ship(order: Order): void;

  /**
   * Attempt to deliver the order
   */
  deliver(order: Order): void;

  /**
   * Attempt to cancel the order
   */
  cancel(order: Order): void;

  /**
   * Attempt to refund the order
   */
  refund(order: Order): void;

  /**
   * Check if transition to given status is valid
   */
  canTransitionTo(status: OrderStatus): boolean;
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

/**
 * Base class for all order states
 * Implements common behavior
 */
export abstract class BaseOrderState implements IOrderState {
  abstract getStatus(): OrderStatus;
  abstract canTransitionTo(status: OrderStatus): boolean;

  confirm(_order: Order): void {
    throw new Error(`Cannot confirm order in ${this.getStatus()} state`);
  }

  process(_order: Order): void {
    throw new Error(`Cannot process order in ${this.getStatus()} state`);
  }

  ship(_order: Order): void {
    throw new Error(`Cannot ship order in ${this.getStatus()} state`);
  }

  deliver(_order: Order): void {
    throw new Error(`Cannot deliver order in ${this.getStatus()} state`);
  }

  cancel(_order: Order): void {
    throw new Error(`Cannot cancel order in ${this.getStatus()} state`);
  }

  refund(_order: Order): void {
    throw new Error(`Cannot refund order in ${this.getStatus()} state`);
  }
}

/**
 * Pending State - Initial state when order is created
 */
export class PendingOrderState extends BaseOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.PENDING;
  }

  confirm(order: Order): void {
    order.setState(new ConfirmedOrderState());
  }

  cancel(order: Order): void {
    order.setState(new CancelledOrderState());
  }

  canTransitionTo(status: OrderStatus): boolean {
    return status === OrderStatus.CONFIRMED || status === OrderStatus.CANCELLED;
  }
}

/**
 * Confirmed State - Order has been confirmed
 */
export class ConfirmedOrderState extends BaseOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.CONFIRMED;
  }

  process(order: Order): void {
    order.setState(new ProcessingOrderState());
  }

  cancel(order: Order): void {
    order.setState(new CancelledOrderState());
  }

  canTransitionTo(status: OrderStatus): boolean {
    return status === OrderStatus.PROCESSING || status === OrderStatus.CANCELLED;
  }
}

/**
 * Processing State - Order is being prepared
 */
export class ProcessingOrderState extends BaseOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.PROCESSING;
  }

  ship(order: Order): void {
    order.setState(new ShippedOrderState());
  }

  cancel(order: Order): void {
    order.setState(new CancelledOrderState());
  }

  canTransitionTo(status: OrderStatus): boolean {
    return status === OrderStatus.SHIPPED || status === OrderStatus.CANCELLED;
  }
}

/**
 * Shipped State - Order has been shipped
 */
export class ShippedOrderState extends BaseOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.SHIPPED;
  }

  deliver(order: Order): void {
    order.setState(new DeliveredOrderState());
  }

  canTransitionTo(status: OrderStatus): boolean {
    return status === OrderStatus.DELIVERED;
  }
}

/**
 * Delivered State - Order has been delivered (final state)
 */
export class DeliveredOrderState extends BaseOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.DELIVERED;
  }

  refund(order: Order): void {
    order.setState(new RefundedOrderState());
  }

  canTransitionTo(status: OrderStatus): boolean {
    return status === OrderStatus.REFUNDED;
  }
}

/**
 * Cancelled State - Order has been cancelled (final state)
 */
export class CancelledOrderState extends BaseOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.CANCELLED;
  }

  refund(order: Order): void {
    order.setState(new RefundedOrderState());
  }

  canTransitionTo(status: OrderStatus): boolean {
    return status === OrderStatus.REFUNDED;
  }
}

/**
 * Refunded State - Order has been refunded (final state)
 */
export class RefundedOrderState extends BaseOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.REFUNDED;
  }

  canTransitionTo(_status: OrderStatus): boolean {
    return false; // Final state, no transitions allowed
  }
}

/**
 * State Factory - Creates appropriate state instances
 * Implements Factory Pattern
 */
export class OrderStateFactory {
  static createState(status: OrderStatus): IOrderState {
    switch (status) {
      case OrderStatus.PENDING:
        return new PendingOrderState();
      case OrderStatus.CONFIRMED:
        return new ConfirmedOrderState();
      case OrderStatus.PROCESSING:
        return new ProcessingOrderState();
      case OrderStatus.SHIPPED:
        return new ShippedOrderState();
      case OrderStatus.DELIVERED:
        return new DeliveredOrderState();
      case OrderStatus.CANCELLED:
        return new CancelledOrderState();
      case OrderStatus.REFUNDED:
        return new RefundedOrderState();
      default:
        throw new Error(`Unknown order status: ${status}`);
    }
  }
}
