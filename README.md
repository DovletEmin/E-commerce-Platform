# E-Commerce Microservices Platform

Современная e-commerce платформа, построенная на микросервисной архитектуре с применением лучших практик разработки и паттернов проектирования.

## 🏗️ Архитектура

Проект следует принципам **Clean Architecture** и **SOLID**, обеспечивая высокую читаемость, тестируемость и поддерживаемость кода.

### Микросервисы

- **API Gateway** - Единая точка входа для всех клиентов
- **Auth Service** - Аутентификация и авторизация (JWT)
- **User Service** - Управление пользователями и профилями
- **Product Service** - Каталог продуктов, поиск и фильтрация
- **Order Service** - Управление заказами и их статусами
- **Payment Service** - Обработка платежей
- **Notification Service** - Отправка уведомлений (email, SMS)

### Технологический стек

- **Backend**: Node.js + TypeScript
- **Databases**: PostgreSQL, MongoDB, Redis
- **Message Broker**: RabbitMQ
- **Containerization**: Docker, Docker Compose
- **API Documentation**: Swagger/OpenAPI

## 🎯 Применяемые паттерны проектирования

### Архитектурные паттерны

- **Clean Architecture** - Разделение на слои: Domain, Application, Infrastructure
- **CQRS** - Разделение команд и запросов
- **Event-Driven Architecture** - Асинхронная коммуникация через события

### Паттерны проектирования (GoF)

- **Repository Pattern** - Абстракция доступа к данным
- **Factory Pattern** - Создание объектов
- **Strategy Pattern** - Различные стратегии оплаты
- **Observer Pattern** - Система событий и уведомлений
- **State Pattern** - Управление состояниями заказов
- **Dependency Injection** - Инверсия зависимостей
- **Adapter Pattern** - Интеграция с внешними сервисами

## 📂 Структура проекта

```
ecommerce-platform/
├── services/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── user-service/
│   ├── product-service/
│   ├── order-service/
│   ├── payment-service/
│   └── notification-service/
├── shared/
│   ├── types/
│   ├── utils/
│   └── events/
├── docker-compose.yml
└── README.md
```

## 🚀 Быстрый старт

### Требования

- Node.js 18+
- Docker и Docker Compose
- npm или yarn

### Установка и запуск

```bash
# Клонировать репозиторий
git clone <repo-url>
cd ecommerce-platform

# Установить зависимости для всех сервисов
npm run install:all

# Запустить все сервисы через Docker Compose
docker-compose up -d

# Или запустить сервисы локально
npm run dev
```

## 📖 Документация API

После запуска, документация Swagger доступна по адресу:

- API Gateway: http://localhost:3000/api-docs

## 🧪 Тестирование

```bash
# Запустить все тесты
npm test

# Запустить тесты с покрытием
npm run test:coverage
```

## 🛠️ Принципы разработки

### SOLID Principles

- **S**ingle Responsibility - Каждый класс имеет одну ответственность
- **O**pen/Closed - Открыт для расширения, закрыт для модификации
- **L**iskov Substitution - Подтипы должны быть заменяемы базовыми типами
- **I**nterface Segregation - Много специализированных интерфейсов
- **D**ependency Inversion - Зависимости на абстракциях, а не на конкретике

### Clean Code

- Понятные имена переменных и функций
- Функции выполняют одну задачу
- Комментарии только там, где необходимо объяснение "почему"
- DRY (Don't Repeat Yourself)
- Обработка ошибок на всех уровнях

## 📝 Лицензия

MIT License

## 🤝 Вклад в проект

Приветствуются pull request'ы! Пожалуйста, следуйте стилю кода проекта и добавляйте тесты для новой функциональности.
