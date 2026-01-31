/**
 * Domain Layer - Payment Strategy Interface
 * Implements Strategy Pattern for different payment methods
 * Each strategy encapsulates a specific payment algorithm
 */

import { Payment } from '../entities/Payment';

/**
 * Strategy Interface
 * Defines the contract that all concrete payment strategies must implement
 */
export interface IPaymentStrategy {
  /**
   * Process payment using this strategy
   */
  process(payment: Payment, paymentDetails: PaymentDetails): Promise<PaymentResult>;

  /**
   * Refund payment using this strategy
   */
  refund(payment: Payment, amount?: number): Promise<boolean>;

  /**
   * Validate payment details before processing
   */
  validate(paymentDetails: PaymentDetails): boolean;

  /**
   * Get strategy name
   */
  getName(): string;
}

export interface PaymentDetails {
  [key: string]: unknown;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
  providerResponse?: unknown;
}

/**
 * Stripe Payment Strategy
 * Concrete implementation for Stripe payments
 */
export class StripePaymentStrategy implements IPaymentStrategy {
  constructor(private readonly apiKey: string) {}

  getName(): string {
    return 'Stripe';
  }

  async process(payment: Payment, paymentDetails: PaymentDetails): Promise<PaymentResult> {
    try {
      if (!this.validate(paymentDetails)) {
        return {
          success: false,
          error: 'Invalid payment details',
        };
      }

      // Simulate Stripe API call
      console.log(`Processing Stripe payment for amount: ${payment.amount}`);

      // In real implementation, call Stripe API:
      // const charge = await stripe.charges.create({...});

      // Simulated success
      const transactionId = `stripe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return {
        success: true,
        transactionId,
        providerResponse: {
          provider: 'stripe',
          timestamp: new Date(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Stripe payment failed',
      };
    }
  }

  async refund(payment: Payment, amount?: number): Promise<boolean> {
    try {
      const refundAmount = amount || payment.amount;

      console.log(`Processing Stripe refund for amount: ${refundAmount}`);

      // In real implementation:
      // await stripe.refunds.create({ charge: payment.transactionId, amount });

      return true;
    } catch (error) {
      console.error('Stripe refund failed:', error);
      return false;
    }
  }

  validate(paymentDetails: PaymentDetails): boolean {
    const { cardToken, email } = paymentDetails;
    return Boolean(cardToken && email);
  }
}

/**
 * PayPal Payment Strategy
 * Concrete implementation for PayPal payments
 */
export class PayPalPaymentStrategy implements IPaymentStrategy {
  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
  ) {}

  getName(): string {
    return 'PayPal';
  }

  async process(payment: Payment, paymentDetails: PaymentDetails): Promise<PaymentResult> {
    try {
      if (!this.validate(paymentDetails)) {
        return {
          success: false,
          error: 'Invalid PayPal payment details',
        };
      }

      console.log(`Processing PayPal payment for amount: ${payment.amount}`);

      // In real implementation:
      // const order = await paypal.orders.create({...});
      // const capture = await paypal.orders.capture(order.id);

      const transactionId = `paypal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return {
        success: true,
        transactionId,
        providerResponse: {
          provider: 'paypal',
          timestamp: new Date(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'PayPal payment failed',
      };
    }
  }

  async refund(payment: Payment, amount?: number): Promise<boolean> {
    try {
      const refundAmount = amount || payment.amount;

      console.log(`Processing PayPal refund for amount: ${refundAmount}`);

      // In real implementation:
      // await paypal.captures.refund(payment.transactionId, { amount });

      return true;
    } catch (error) {
      console.error('PayPal refund failed:', error);
      return false;
    }
  }

  validate(paymentDetails: PaymentDetails): boolean {
    const { orderId, payerId } = paymentDetails;
    return Boolean(orderId && payerId);
  }
}

/**
 * Credit Card Payment Strategy
 * Direct credit card processing
 */
export class CreditCardPaymentStrategy implements IPaymentStrategy {
  getName(): string {
    return 'CreditCard';
  }

  async process(payment: Payment, paymentDetails: PaymentDetails): Promise<PaymentResult> {
    try {
      if (!this.validate(paymentDetails)) {
        return {
          success: false,
          error: 'Invalid credit card details',
        };
      }

      console.log(`Processing credit card payment for amount: ${payment.amount}`);

      // Simulate card processing
      const { cardNumber, cvv, expiryDate } = paymentDetails;

      // In real implementation:
      // - Tokenize card details
      // - Call payment gateway API
      // - Handle 3D Secure if needed

      const transactionId = `cc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return {
        success: true,
        transactionId,
        providerResponse: {
          provider: 'credit_card',
          lastFour: (cardNumber as string).slice(-4),
          timestamp: new Date(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Credit card payment failed',
      };
    }
  }

  async refund(payment: Payment, amount?: number): Promise<boolean> {
    try {
      const refundAmount = amount || payment.amount;
      console.log(`Processing credit card refund for amount: ${refundAmount}`);
      return true;
    } catch (error) {
      return false;
    }
  }

  validate(paymentDetails: PaymentDetails): boolean {
    const { cardNumber, cvv, expiryDate, cardholderName } = paymentDetails;

    if (!cardNumber || !cvv || !expiryDate || !cardholderName) {
      return false;
    }

    // Basic card number validation (Luhn algorithm would be used in production)
    const cardNumberStr = String(cardNumber).replace(/\s/g, '');
    if (cardNumberStr.length < 13 || cardNumberStr.length > 19) {
      return false;
    }

    // CVV validation
    const cvvStr = String(cvv);
    if (cvvStr.length < 3 || cvvStr.length > 4) {
      return false;
    }

    return true;
  }
}

/**
 * Bank Transfer Payment Strategy
 */
export class BankTransferPaymentStrategy implements IPaymentStrategy {
  getName(): string {
    return 'BankTransfer';
  }

  async process(payment: Payment, paymentDetails: PaymentDetails): Promise<PaymentResult> {
    try {
      if (!this.validate(paymentDetails)) {
        return {
          success: false,
          error: 'Invalid bank transfer details',
        };
      }

      console.log(`Processing bank transfer for amount: ${payment.amount}`);

      // Bank transfers are usually not instant
      // This would typically create a pending transaction

      const transactionId = `bank_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return {
        success: true,
        transactionId,
        providerResponse: {
          provider: 'bank_transfer',
          status: 'pending',
          estimatedCompletion: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
          timestamp: new Date(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Bank transfer failed',
      };
    }
  }

  async refund(payment: Payment, amount?: number): Promise<boolean> {
    try {
      const refundAmount = amount || payment.amount;
      console.log(`Processing bank transfer refund for amount: ${refundAmount}`);
      // Refunds for bank transfers typically take 5-10 business days
      return true;
    } catch (error) {
      return false;
    }
  }

  validate(paymentDetails: PaymentDetails): boolean {
    const { accountNumber, routingNumber, accountHolderName } = paymentDetails;
    return Boolean(accountNumber && routingNumber && accountHolderName);
  }
}

/**
 * Payment Strategy Factory
 * Factory Pattern to create appropriate strategy based on payment method
 */
export class PaymentStrategyFactory {
  private strategies: Map<string, IPaymentStrategy> = new Map();

  /**
   * Register a payment strategy
   */
  registerStrategy(provider: string, strategy: IPaymentStrategy): void {
    this.strategies.set(provider.toUpperCase(), strategy);
  }

  /**
   * Get strategy for a provider
   */
  getStrategy(provider: string): IPaymentStrategy {
    const strategy = this.strategies.get(provider.toUpperCase());

    if (!strategy) {
      throw new Error(`Payment strategy not found for provider: ${provider}`);
    }

    return strategy;
  }

  /**
   * Check if strategy exists
   */
  hasStrategy(provider: string): boolean {
    return this.strategies.has(provider.toUpperCase());
  }

  /**
   * Get all registered providers
   */
  getAvailableProviders(): string[] {
    return Array.from(this.strategies.keys());
  }
}
