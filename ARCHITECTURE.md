# 🛒 E-Commerce Microservices Platform

> **Чистый, масштабируемый open source проект с применением лучших практик разработки**

Современная e-commerce платформа, построенная на микросервисной архитектуре с полным применением **SOLID принципов**, **Design Patterns** и **Clean Architecture**.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)

---

## 📋 Содержание

- [Архитектура](#архитектура)
- [Применяемые паттерны](#применяемые-паттерны)
- [Микросервисы](#микросервисы)
- [Технологический стек](#технологический-стек)
- [Быстрый старт](#быстрый-старт)
- [Примеры кода](#примеры-кода)
- [Структура проекта](#структура-проекта)

---

## 🏗️ Архитектура

### Clean Architecture

Каждый микросервис следует принципам **Clean Architecture** с четким разделением на слои:

```
┌─────────────────────────────────────────────┐
│         Presentation Layer (API)            │
│   Controllers, Routes, Middleware, DTOs     │
├─────────────────────────────────────────────┤
│       Application Layer (Use Cases)         │
│    Business Logic Orchestration             │
├─────────────────────────────────────────────┤
│         Domain Layer (Entities)             │
│   Business Rules, Entities, Interfaces      │
├─────────────────────────────────────────────┤
│    Infrastructure Layer (Implementations)   │
│   Database, External APIs, Services         │
└─────────────────────────────────────────────┘
```

**Ключевые преимущества:**

- ✅ Независимость от фреймворков
- ✅ Легкая тестируемость
- ✅ Независимость от UI
- ✅ Независимость от базы данных
- ✅ Независимость от внешних сервисов

### Event-Driven Architecture

Микросервисы общаются через **RabbitMQ** для асинхронной обработки:

```
Order Service  ──→  [RabbitMQ]  ──→  Payment Service
                        ↓
                 Notification Service
```

---

## 🎯 Применяемые паттерны

### Архитектурные паттерны

#### ✨ Clean Architecture

Разделение на слои с зависимостями, направленными внутрь к Domain Layer.

#### ✨ CQRS (Command Query Responsibility Segregation)

Разделение операций чтения и записи для оптимизации производительности.

#### ✨ Event-Driven Architecture

Асинхронная коммуникация через события для слабого связывания сервисов.

---

### Паттерны проектирования (GoF)

#### 🔹 Repository Pattern

**Применение:** Все сервисы  
**Цель:** Абстракция доступа к данным

```typescript
// Domain Layer - Interface
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<User>;
  update(user: User): Promise<User>;
}

// Infrastructure Layer - Implementation
export class PostgresUserRepository implements IUserRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<User | null> {
    const result = await this.pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] ? this.mapToEntity(result.rows[0]) : null;
  }
}
```

---

#### 🔹 Factory Pattern

**Применение:** Auth Service, Order Service, Payment Service  
**Цель:** Инкапсуляция создания объектов

```typescript
// User Entity with Factory Method
export class User {
  private constructor(private props: UserProps) {}

  // Factory Method
  static create(email: string, passwordHash: string, firstName: string, lastName: string): User {
    return new User({
      id: crypto.randomUUID(),
      email: email.toLowerCase(),
      passwordHash,
      firstName,
      lastName,
      role: UserRole.CUSTOMER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // Factory for reconstruction from DB
  static fromPersistence(props: UserProps): User {
    return new User(props);
  }
}
```

---

#### 🔹 Strategy Pattern ⭐

**Применение:** Payment Service  
**Цель:** Выбор алгоритма в runtime

```typescript
// Strategy Interface
export interface IPaymentStrategy {
  process(payment: Payment, details: PaymentDetails): Promise<PaymentResult>;
  refund(payment: Payment, amount?: number): Promise<boolean>;
  validate(details: PaymentDetails): boolean;
}

// Concrete Strategies
export class StripePaymentStrategy implements IPaymentStrategy {
  async process(payment: Payment, details: PaymentDetails): Promise<PaymentResult> {
    // Stripe-specific logic
    const charge = await stripe.charges.create({
      amount: payment.amount * 100,
      currency: payment.currency,
      source: details.cardToken,
    });

    return {
      success: true,
      transactionId: charge.id,
    };
  }
}

export class PayPalPaymentStrategy implements IPaymentStrategy {
  async process(payment: Payment, details: PaymentDetails): Promise<PaymentResult> {
    // PayPal-specific logic
    const order = await paypal.orders.capture(details.orderId);

    return {
      success: true,
      transactionId: order.id,
    };
  }
}

// Strategy Factory
export class PaymentStrategyFactory {
  private strategies = new Map<string, IPaymentStrategy>();

  registerStrategy(provider: string, strategy: IPaymentStrategy): void {
    this.strategies.set(provider, strategy);
  }

  getStrategy(provider: string): IPaymentStrategy {
    const strategy = this.strategies.get(provider);
    if (!strategy) throw new Error(`Strategy not found: ${provider}`);
    return strategy;
  }
}

// Usage
const factory = new PaymentStrategyFactory();
factory.registerStrategy('STRIPE', new StripePaymentStrategy(apiKey));
factory.registerStrategy('PAYPAL', new PayPalPaymentStrategy(clientId));

// Select strategy at runtime
const strategy = factory.getStrategy(payment.provider);
const result = await strategy.process(payment, paymentDetails);
```

**Преимущества:**

- ✅ Легко добавить новый способ оплаты
- ✅ Каждая стратегия изолирована
- ✅ Open/Closed Principle
- ✅ Нет больших if/else или switch

---

#### 🔹 State Pattern ⭐

**Применение:** Order Service  
**Цель:** Управление состояниями с контролем переходов

```typescript
// State Interface
export interface IOrderState {
  getStatus(): OrderStatus;
  confirm(order: Order): void;
  process(order: Order): void;
  ship(order: Order): void;
  deliver(order: Order): void;
  cancel(order: Order): void;
  canTransitionTo(status: OrderStatus): boolean;
}

// Concrete States
export class PendingOrderState implements IOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.PENDING;
  }

  confirm(order: Order): void {
    order.setState(new ConfirmedOrderState());
  }

  cancel(order: Order): void {
    order.setState(new CancelledOrderState());
  }

  // Other transitions throw errors
  process(order: Order): void {
    throw new Error('Cannot process order in PENDING state');
  }
}

export class ConfirmedOrderState implements IOrderState {
  getStatus(): OrderStatus {
    return OrderStatus.CONFIRMED;
  }

  process(order: Order): void {
    order.setState(new ProcessingOrderState());
  }

  cancel(order: Order): void {
    order.setState(new CancelledOrderState());
  }
}

// Order Entity uses State Pattern
export class Order {
  private state: IOrderState;

  constructor(props: OrderProps, status: OrderStatus) {
    this.state = OrderStateFactory.createState(status);
  }

  // Delegate to current state
  confirm(): void {
    this.state.confirm(this);
  }

  process(): void {
    this.state.process(this);
  }

  ship(): void {
    this.state.ship(this);
  }

  // Internal method for state transition
  setState(newState: IOrderState): void {
    this.state = newState;
    this.updatedAt = new Date();
  }

  get status(): OrderStatus {
    return this.state.getStatus();
  }
}

// Usage
const order = Order.create(userId, items, address);
console.log(order.status); // PENDING

order.confirm();
console.log(order.status); // CONFIRMED

order.process();
console.log(order.status); // PROCESSING

order.ship();
console.log(order.status); // SHIPPED

// Invalid transition will throw error
order.cancel(); // Error: Cannot cancel order in SHIPPED state
```

**Преимущества:**

- ✅ Явные разрешенные переходы между состояниями
- ✅ Каждое состояние инкапсулирует свое поведение
- ✅ Нет сложных условных операторов
- ✅ Легко добавить новые состояния

---

#### 🔹 Dependency Injection

**Применение:** Все сервисы  
**Цель:** Инверсия управления зависимостями

```typescript
// DI Container
export class Container {
  private _userRepository?: IUserRepository;
  private _passwordService?: IPasswordService;
  private _tokenService?: ITokenService;

  // Lazy initialization
  get userRepository(): IUserRepository {
    if (!this._userRepository) {
      this._userRepository = new PostgresUserRepository(this.dbPool);
    }
    return this._userRepository;
  }

  get loginUseCase(): LoginUserUseCase {
    return new LoginUserUseCase(
      this.userRepository, // Injected dependency
      this.passwordService, // Injected dependency
      this.tokenService, // Injected dependency
      this.cacheService, // Injected dependency
    );
  }
}

// Use Case with injected dependencies
export class LoginUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordService: IPasswordService,
    private readonly tokenService: ITokenService,
    private readonly cacheService: ICacheService,
  ) {}

  async execute(dto: LoginUserDTO): Promise<Result<LoginResult>> {
    const user = await this.userRepository.findByEmail(dto.email);
    const isValid = await this.passwordService.compare(dto.password, user.passwordHash);
    const token = this.tokenService.generateAccessToken(user.id, user.email);
    // ...
  }
}
```

---

#### 🔹 Observer Pattern

**Применение:** Event System  
**Цель:** Уведомление о событиях

```typescript
// Event Publisher
export interface IEventPublisher {
  publish(eventName: string, data: unknown): Promise<void>;
}

// RabbitMQ Event Publisher
export class RabbitMQEventPublisher implements IEventPublisher {
  async publish(eventName: string, data: unknown): Promise<void> {
    await this.channel.publish('events', eventName, Buffer.from(JSON.stringify(data)));
  }
}

// Event Subscriber
export interface IEventSubscriber {
  subscribe(eventName: string, handler: (data: unknown) => Promise<void>): Promise<void>;
}

// Usage
await eventPublisher.publish('ORDER_CREATED', {
  orderId: order.id,
  userId: order.userId,
  totalAmount: order.totalAmount,
});

// In Notification Service
await eventSubscriber.subscribe('ORDER_CREATED', async (data) => {
  await sendEmail(data.userId, 'Order Confirmation', data);
});
```

---

#### 🔹 Adapter Pattern

**Применение:** Infrastructure Layer  
**Цель:** Адаптация внешних API к нашим интерфейсам

```typescript
// Our interface
export interface IEmailService {
  sendEmail(to: string, subject: string, body: string): Promise<boolean>;
}

// Adapter for SendGrid
export class SendGridEmailAdapter implements IEmailService {
  constructor(private readonly client: SendGridClient) {}

  async sendEmail(to: string, subject: string, body: string): Promise<boolean> {
    // Adapt our interface to SendGrid's API
    await this.client.send({
      to,
      from: 'noreply@ecommerce.com',
      subject,
      html: body,
    });
    return true;
  }
}

// Adapter for AWS SES
export class SESEmailAdapter implements IEmailService {
  constructor(private readonly ses: AWS.SES) {}

  async sendEmail(to: string, subject: string, body: string): Promise<boolean> {
    // Adapt our interface to AWS SES API
    await this.ses
      .sendEmail({
        Destination: { ToAddresses: [to] },
        Message: {
          Subject: { Data: subject },
          Body: { Html: { Data: body } },
        },
        Source: 'noreply@ecommerce.com',
      })
      .promise();
    return true;
  }
}
```

---

#### 🔹 Singleton Pattern

**Применение:** Database Connection, Config  
**Цель:** Единственный экземпляр класса

```typescript
export class DatabaseConnection {
  private static instance: Pool;

  static getInstance(url: string): Pool {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new Pool({ connectionString: url });
    }
    return DatabaseConnection.instance;
  }
}

// Usage
const db = DatabaseConnection.getInstance(process.env.DATABASE_URL);
```

---

#### 🔹 Result Pattern

**Применение:** Use Cases  
**Цель:** Явная обработка ошибок без exceptions

```typescript
export class Result<T> {
  private constructor(
    public readonly success: boolean,
    public readonly data?: T,
    public readonly error?: string,
  ) {}

  static ok<T>(data: T): Result<T> {
    return new Result(true, data);
  }

  static fail<T>(error: string): Result<T> {
    return new Result(false, undefined, error);
  }
}

// Usage
async execute(dto: LoginDTO): Promise<Result<LoginResult>> {
  const user = await this.userRepository.findByEmail(dto.email);
  if (!user) {
    return Result.fail('Invalid credentials');
  }

  const isValid = await this.passwordService.compare(dto.password, user.passwordHash);
  if (!isValid) {
    return Result.fail('Invalid credentials');
  }

  return Result.ok({ user, token });
}
```

---

## 🔐 SOLID Принципы

### Single Responsibility Principle

Каждый класс отвечает за одну вещь:

- `UserRepository` - только работа с данными пользователей
- `PasswordService` - только хеширование паролей
- `TokenService` - только работа с токенами

### Open/Closed Principle

Открыт для расширения, закрыт для модификации:

- Добавление нового способа оплаты не требует изменения существующего кода
- Новое состояние заказа добавляется через новый класс

### Liskov Substitution Principle

Любая реализация интерфейса может заменить другую:

```typescript
const repository: IUserRepository = new PostgresUserRepository(pool);
// OR
const repository: IUserRepository = new MongoUserRepository(client);
// Code using repository works with both
```

### Interface Segregation Principle

Маленькие, специализированные интерфейсы:

```typescript
interface IPasswordService { ... }
interface ITokenService { ... }
interface ICacheService { ... }
// Instead of one big IAuthService
```

### Dependency Inversion Principle

Зависимость от абстракций, а не от конкретных реализаций:

```typescript
class LoginUseCase {
  constructor(
    private readonly userRepository: IUserRepository, // Interface, not class
    private readonly passwordService: IPasswordService, // Interface, not class
  ) {}
}
```

---

## 📦 Микросервисы

### 🔐 Auth Service

- JWT аутентификация
- Регистрация и логин
- Refresh tokens
- Password hashing (bcrypt)
- Account locking after failed attempts
- **Паттерны:** Repository, Factory, DI, Singleton

### 👤 User Service

- Управление профилями
- Адреса пользователей
- Роли и permissions
- **Паттерны:** Repository, Factory, DI

### 📦 Product Service

- Каталог продуктов
- Поиск и фильтрация
- Управление inventory
- **Паттерны:** Repository, Factory, Strategy (для поиска)

### 🛒 Order Service

- Создание заказов
- **State Pattern** для статусов
- История изменений
- Расчет стоимости
- **Паттерны:** State, Repository, Factory, DI

### 💳 Payment Service

- **Strategy Pattern** для способов оплаты
- Stripe, PayPal, Credit Card, Bank Transfer
- Возвраты (Refunds)
- **Паттерны:** Strategy, Factory, Repository, DI

### 🔔 Notification Service

- Email уведомления
- SMS (опционально)
- **Observer Pattern** через RabbitMQ
- **Паттерны:** Observer, Adapter, Template Method

### 🚪 API Gateway

- Единая точка входа
- Routing к микросервисам
- Rate limiting
- Authentication middleware
- **Паттерны:** Proxy, Chain of Responsibility (middleware)

---

## 🛠 Технологический стек

### Backend

- **Runtime:** Node.js 18+
- **Language:** TypeScript 5.3+
- **Framework:** Express.js
- **Validation:** Zod

### Databases

- **PostgreSQL** - Users, Orders, Payments
- **MongoDB** - Products (flexible schema)
- **Redis** - Caching, Sessions

### Message Queue

- **RabbitMQ** - Event-driven communication

### DevOps

- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

---

## 🚀 Быстрый старт

### Требования

- Node.js 18+
- Docker & Docker Compose
- npm или yarn

### Установка

```bash
# Клонировать репозиторий
git clone https://github.com/your-username/ecommerce-platform.git
cd ecommerce-platform

# Установить зависимости для всех сервисов
npm run install:all

# Запустить инфраструктуру (PostgreSQL, MongoDB, Redis, RabbitMQ)
docker-compose up -d postgres mongodb redis rabbitmq

# Запустить все микросервисы
docker-compose up
```

### Доступ к сервисам

- **API Gateway:** http://localhost:3000
- **Auth Service:** http://localhost:3001
- **User Service:** http://localhost:3002
- **Product Service:** http://localhost:3003
- **Order Service:** http://localhost:3004
- **Payment Service:** http://localhost:3005
- **RabbitMQ Management:** http://localhost:15672 (guest/guest)

---

## 📚 Примеры использования

### Регистрация пользователя

```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Создание заказа

```bash
POST http://localhost:3000/api/orders
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "items": [
    {
      "productId": "prod-123",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postalCode": "10001",
    "phone": "+1234567890"
  }
}
```

### Оплата заказа

```bash
POST http://localhost:3000/api/payments
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "orderId": "order-123",
  "amount": 99.99,
  "currency": "USD",
  "method": "CREDIT_CARD",
  "provider": "STRIPE",
  "paymentDetails": {
    "cardToken": "tok_visa",
    "email": "user@example.com"
  }
}
```

---

## 📁 Структура проекта

```
ecommerce-platform/
├── services/
│   ├── api-gateway/
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── auth-service/
│   │   ├── src/
│   │   │   ├── domain/           # Business logic
│   │   │   │   ├── entities/
│   │   │   │   ├── repositories/
│   │   │   │   └── services/
│   │   │   ├── application/      # Use cases
│   │   │   ├── infrastructure/   # External concerns
│   │   │   └── presentation/     # API layer
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── order-service/
│   │   ├── src/
│   │   │   └── domain/
│   │   │       └── states/       # State Pattern
│   │   └── ...
│   ├── payment-service/
│   │   ├── src/
│   │   │   └── domain/
│   │   │       └── strategies/   # Strategy Pattern
│   │   └── ...
│   └── ...
├── shared/
│   ├── types/                    # Shared TypeScript types
│   └── utils/                    # Shared utilities
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 🧪 Тестирование

```bash
# Запустить все тесты
npm test

# Тесты с покрытием
npm run test:coverage

# Тесты конкретного сервиса
npm test --workspace=services/auth-service
```

---

## 📈 Best Practices

### ✅ Clean Code

- Понятные имена переменных и функций
- Функции делают одну вещь
- Комментарии объясняют "почему", а не "что"
- DRY (Don't Repeat Yourself)

### ✅ Error Handling

- Result Pattern для явной обработки
- Централизованная обработка в API Gateway
- Логирование всех ошибок

### ✅ Security

- JWT токены с коротким сроком жизни
- Bcrypt для хеширования паролей
- Rate limiting
- Helmet для security headers
- Валидация всех входных данных

### ✅ Performance

- Redis кеширование
- Database indexes
- Connection pooling
- Асинхронные операции

---

## 🤝 Contributing

Приветствуются Pull Request'ы! Пожалуйста:

1. Fork проект
2. Создайте feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit изменения (`git commit -m 'Add some AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

---

## 📝 Лицензия

MIT License - см. [LICENSE](LICENSE)

---

## 👥 Авторы

Проект создан как демонстрация best practices в разработке микросервисов.

---

## 🌟 Acknowledgments

- Clean Architecture by Robert C. Martin
- Design Patterns by Gang of Four
- Domain-Driven Design by Eric Evans
- Microservices Patterns by Chris Richardson

---

## 📞 Контакты

- **GitHub Issues:** Для вопросов и предложений
- **Email:** support@ecommerce-platform.com (пример)

---

Made with ❤️ and Clean Code principles
