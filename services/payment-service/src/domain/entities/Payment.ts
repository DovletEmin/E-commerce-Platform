/**
 * Domain Layer - Payment Entity
 * Encapsulates payment business logic
 */

import { randomUUID } from 'crypto';

export interface PaymentProps {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  provider: string;
  status: PaymentStatus;
  transactionId?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  PAYPAL = 'PAYPAL',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CRYPTO = 'CRYPTO',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

/**
 * Payment Entity
 * Rich domain model with business logic
 */
export class Payment {
  private constructor(private props: PaymentProps) {
    this.validate();
  }

  /**
   * Factory method for creating new payment
   */
  static create(
    orderId: string,
    userId: string,
    amount: number,
    currency: string,
    method: PaymentMethod,
    provider: string,
    metadata?: Record<string, unknown>,
  ): Payment {
    return new Payment({
      id: randomUUID(),
      orderId,
      userId,
      amount,
      currency: currency.toUpperCase(),
      method,
      provider: provider.toUpperCase(),
      status: PaymentStatus.PENDING,
      metadata,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Reconstruct from persistence
   */
  static fromPersistence(props: PaymentProps): Payment {
    return new Payment(props);
  }

  private validate(): void {
    if (this.props.amount <= 0) {
      throw new Error('Payment amount must be greater than zero');
    }

    if (!this.props.orderId) {
      throw new Error('Order ID is required');
    }

    if (!this.props.userId) {
      throw new Error('User ID is required');
    }
  }

  // Getters
  get id(): string {
    return this.props.id;
  }

  get orderId(): string {
    return this.props.orderId;
  }

  get userId(): string {
    return this.props.userId;
  }

  get amount(): number {
    return this.props.amount;
  }

  get currency(): string {
    return this.props.currency;
  }

  get method(): PaymentMethod {
    return this.props.method;
  }

  get provider(): string {
    return this.props.provider;
  }

  get status(): PaymentStatus {
    return this.props.status;
  }

  get transactionId(): string | undefined {
    return this.props.transactionId;
  }

  get metadata(): Record<string, unknown> | undefined {
    return this.props.metadata ? { ...this.props.metadata } : undefined;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // Business logic methods
  markAsProcessing(): void {
    if (this.props.status !== PaymentStatus.PENDING) {
      throw new Error('Can only process pending payments');
    }
    this.props.status = PaymentStatus.PROCESSING;
    this.props.updatedAt = new Date();
  }

  complete(transactionId: string): void {
    if (this.props.status !== PaymentStatus.PROCESSING) {
      throw new Error('Can only complete processing payments');
    }
    this.props.status = PaymentStatus.COMPLETED;
    this.props.transactionId = transactionId;
    this.props.updatedAt = new Date();
  }

  fail(reason?: string): void {
    this.props.status = PaymentStatus.FAILED;
    if (reason && this.props.metadata) {
      this.props.metadata.failureReason = reason;
    }
    this.props.updatedAt = new Date();
  }

  cancel(): void {
    if (this.props.status === PaymentStatus.COMPLETED) {
      throw new Error('Cannot cancel completed payment. Use refund instead.');
    }
    this.props.status = PaymentStatus.CANCELLED;
    this.props.updatedAt = new Date();
  }

  refund(): void {
    if (this.props.status !== PaymentStatus.COMPLETED) {
      throw new Error('Can only refund completed payments');
    }
    this.props.status = PaymentStatus.REFUNDED;
    this.props.updatedAt = new Date();
  }

  isCompleted(): boolean {
    return this.props.status === PaymentStatus.COMPLETED;
  }

  isFailed(): boolean {
    return this.props.status === PaymentStatus.FAILED;
  }

  canBeRefunded(): boolean {
    return this.props.status === PaymentStatus.COMPLETED;
  }

  toPersistence() {
    return { ...this.props };
  }

  toDTO() {
    return {
      id: this.id,
      orderId: this.orderId,
      userId: this.userId,
      amount: this.amount,
      currency: this.currency,
      method: this.method,
      provider: this.provider,
      status: this.status,
      transactionId: this.transactionId,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
