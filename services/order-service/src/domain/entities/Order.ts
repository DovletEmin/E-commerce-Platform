/**
 * Domain Layer - Order Entity
 * Rich domain model with business logic
 * Uses State Pattern for status management
 */

import { randomUUID } from 'crypto';
import { IOrderState, OrderStatus, OrderStateFactory } from '../states/OrderState';

export interface OrderProps {
  id: string;
  userId: string;
  items: OrderItem[];
  shippingAddress: Address;
  billingAddress: Address;
  subtotal: number;
  tax: number;
  shippingCost: number;
  totalAmount: number;
  paymentId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
}

/**
 * Order Entity - Aggregate Root
 * Encapsulates business logic and uses State Pattern for status transitions
 */
export class Order {
  private state: IOrderState;
  private statusHistory: StatusHistoryEntry[] = [];

  private constructor(
    private props: OrderProps,
    status: OrderStatus,
  ) {
    this.state = OrderStateFactory.createState(status);
    this.validate();
  }

  /**
   * Factory method for creating a new order
   */
  static create(
    userId: string,
    items: OrderItem[],
    shippingAddress: Address,
    billingAddress: Address,
    notes?: string,
  ): Order {
    if (items.length === 0) {
      throw new Error('Order must have at least one item');
    }

    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.1; // 10% tax
    const shippingCost = subtotal > 100 ? 0 : 10; // Free shipping over $100
    const totalAmount = subtotal + tax + shippingCost;

    const order = new Order(
      {
        id: randomUUID(),
        userId,
        items,
        shippingAddress,
        billingAddress,
        subtotal,
        tax,
        shippingCost,
        totalAmount,
        notes,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      OrderStatus.PENDING,
    );

    order.addToHistory(OrderStatus.PENDING, 'Order created');

    return order;
  }

  /**
   * Factory method for reconstructing from persistence
   */
  static fromPersistence(props: OrderProps, status: OrderStatus): Order {
    return new Order(props, status);
  }

  private validate(): void {
    if (this.props.items.length === 0) {
      throw new Error('Order must have at least one item');
    }

    if (this.props.totalAmount <= 0) {
      throw new Error('Order total must be greater than zero');
    }

    if (!this.props.shippingAddress || !this.props.billingAddress) {
      throw new Error('Shipping and billing addresses are required');
    }
  }

  // Getters
  get id(): string {
    return this.props.id;
  }

  get userId(): string {
    return this.props.userId;
  }

  get items(): OrderItem[] {
    return [...this.props.items];
  }

  get shippingAddress(): Address {
    return { ...this.props.shippingAddress };
  }

  get billingAddress(): Address {
    return { ...this.props.billingAddress };
  }

  get status(): OrderStatus {
    return this.state.getStatus();
  }

  get subtotal(): number {
    return this.props.subtotal;
  }

  get tax(): number {
    return this.props.tax;
  }

  get shippingCost(): number {
    return this.props.shippingCost;
  }

  get totalAmount(): number {
    return this.props.totalAmount;
  }

  get paymentId(): string | undefined {
    return this.props.paymentId;
  }

  get notes(): string | undefined {
    return this.props.notes;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  /**
   * State Pattern - Delegate state transitions to state objects
   */
  setState(newState: IOrderState): void {
    const oldStatus = this.state.getStatus();
    this.state = newState;
    this.props.updatedAt = new Date();
    this.addToHistory(this.state.getStatus(), `Status changed from ${oldStatus}`);
  }

  /**
   * Business methods - delegate to current state
   */
  confirm(): void {
    this.state.confirm(this);
  }

  process(): void {
    this.state.process(this);
  }

  ship(): void {
    this.state.ship(this);
  }

  deliver(): void {
    this.state.deliver(this);
  }

  cancel(): void {
    this.state.cancel(this);
  }

  refund(): void {
    this.state.refund(this);
  }

  /**
   * Set payment ID when payment is processed
   */
  setPaymentId(paymentId: string): void {
    this.props.paymentId = paymentId;
    this.props.updatedAt = new Date();
  }

  /**
   * Check if order can transition to given status
   */
  canTransitionTo(status: OrderStatus): boolean {
    return this.state.canTransitionTo(status);
  }

  /**
   * Add notes to the order
   */
  addNotes(notes: string): void {
    this.props.notes = this.props.notes ? `${this.props.notes}\n${notes}` : notes;
    this.props.updatedAt = new Date();
  }

  /**
   * Track status changes
   */
  private addToHistory(status: OrderStatus, notes: string): void {
    this.statusHistory.push({
      status,
      timestamp: new Date(),
      notes,
    });
  }

  getStatusHistory(): StatusHistoryEntry[] {
    return [...this.statusHistory];
  }

  /**
   * Calculate items count
   */
  getTotalItems(): number {
    return this.props.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  /**
   * Check if order is in final state
   */
  isFinalState(): boolean {
    const finalStates = [OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.REFUNDED];
    return finalStates.includes(this.status);
  }

  /**
   * Convert to persistence format
   */
  toPersistence() {
    return {
      ...this.props,
      status: this.status,
      statusHistory: this.statusHistory,
    };
  }

  /**
   * Convert to DTO for API responses
   */
  toDTO() {
    return {
      id: this.id,
      userId: this.userId,
      items: this.items,
      shippingAddress: this.shippingAddress,
      billingAddress: this.billingAddress,
      status: this.status,
      subtotal: this.subtotal,
      tax: this.tax,
      shippingCost: this.shippingCost,
      totalAmount: this.totalAmount,
      paymentId: this.paymentId,
      notes: this.notes,
      statusHistory: this.statusHistory,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

interface StatusHistoryEntry {
  status: OrderStatus;
  timestamp: Date;
  notes: string;
}
