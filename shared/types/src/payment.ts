/**
 * Payment domain types and interfaces
 */

export interface IPayment {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  provider: PaymentProvider;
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

export enum PaymentProvider {
  STRIPE = 'STRIPE',
  PAYPAL = 'PAYPAL',
  SQUARE = 'SQUARE',
  MANUAL = 'MANUAL',
}

export interface CreatePaymentDTO {
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  provider: PaymentProvider;
  metadata?: Record<string, unknown>;
}

export interface ProcessPaymentDTO {
  paymentId: string;
  paymentDetails: Record<string, unknown>;
}

export interface RefundPaymentDTO {
  paymentId: string;
  amount?: number;
  reason?: string;
}

export interface IPaymentStrategy {
  process(payment: IPayment, details: Record<string, unknown>): Promise<PaymentResult>;
  refund(payment: IPayment, amount?: number): Promise<boolean>;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}
