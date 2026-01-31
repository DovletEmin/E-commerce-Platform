# Payment Service - Strategy Pattern Demo

## 🎯 Strategy Pattern Implementation

Payment Service демонстрирует **Strategy Pattern** для обработки различных способов оплаты.

### Структура паттерна

```
IPaymentStrategy (Interface)
├── StripePaymentStrategy
├── PayPalPaymentStrategy
├── CreditCardPaymentStrategy
└── BankTransferPaymentStrategy
```

### Преимущества Strategy Pattern

1. **Open/Closed Principle** - Легко добавить новый способ оплаты без изменения существующего кода
2. **Single Responsibility** - Каждая стратегия отвечает только за свой способ оплаты
3. **Замена алгоритма в runtime** - Можно динамически выбирать стратегию
4. **Устранение условных операторов** - Нет больших if/switch для разных способов оплаты

### Пример использования

```typescript
// Создание фабрики стратегий
const factory = new PaymentStrategyFactory();

// Регистрация стратегий
factory.registerStrategy('STRIPE', new StripePaymentStrategy(apiKey));
factory.registerStrategy('PAYPAL', new PayPalPaymentStrategy(clientId, secret));
factory.registerStrategy('CREDIT_CARD', new CreditCardPaymentStrategy());

// Использование
const strategy = factory.getStrategy(payment.provider);
const result = await strategy.process(payment, paymentDetails);
```

### Добавление новой стратегии

Чтобы добавить новый способ оплаты (например, Cryptocurrency):

```typescript
export class CryptoPaymentStrategy implements IPaymentStrategy {
  getName(): string {
    return 'Crypto';
  }

  async process(payment: Payment, details: PaymentDetails): Promise<PaymentResult> {
    // Implement crypto payment logic
  }

  async refund(payment: Payment, amount?: number): Promise<boolean> {
    // Implement crypto refund logic
  }

  validate(details: PaymentDetails): boolean {
    // Validate crypto payment details
  }
}

// Register it
factory.registerStrategy('CRYPTO', new CryptoPaymentStrategy());
```

## 🔑 Поддерживаемые провайдеры

- **Stripe** - Credit/Debit cards
- **PayPal** - PayPal payments
- **Credit Card** - Direct card processing
- **Bank Transfer** - ACH/Wire transfers

## 📡 API Endpoints

### POST /api/payments

Create and process payment

```json
{
  "orderId": "order-123",
  "userId": "user-456",
  "amount": 99.99,
  "currency": "USD",
  "method": "CREDIT_CARD",
  "provider": "STRIPE",
  "paymentDetails": {
    "cardToken": "tok_...",
    "email": "user@example.com"
  }
}
```

### POST /api/payments/:id/refund

Refund a payment

```json
{
  "amount": 50.0,
  "reason": "Customer request"
}
```

### GET /api/payments/:id

Get payment details

### GET /api/payments/order/:orderId

Get payments for an order

## 🚀 Design Patterns Used

### Strategy Pattern

Different payment processing algorithms encapsulated in separate strategy classes.

### Factory Pattern

`PaymentStrategyFactory` creates appropriate strategy instances.

### Repository Pattern

Data access abstraction for payment persistence.

### Dependency Injection

Dependencies injected through constructor.
