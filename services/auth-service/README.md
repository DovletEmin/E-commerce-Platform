# Auth Service

Микросервис аутентификации и авторизации для e-commerce платформы.

## 🏗️ Архитектура

Сервис построен по принципам **Clean Architecture** с четким разделением на слои:

### Слои архитектуры

```
src/
├── domain/              # Domain Layer (Бизнес-логика)
│   ├── entities/        # Сущности домена
│   ├── repositories/    # Интерфейсы репозиториев
│   └── services/        # Интерфейсы доменных сервисов
├── application/         # Application Layer (Use Cases)
│   └── use-cases/       # Сценарии использования
├── infrastructure/      # Infrastructure Layer (Реализации)
│   ├── database/        # Подключение к БД
│   ├── repositories/    # Реализации репозиториев
│   └── services/        # Реализации сервисов
├── presentation/        # Presentation Layer (API)
│   ├── controllers/     # HTTP контроллеры
│   ├── middleware/      # Middleware
│   └── routes/          # Маршруты
├── di/                  # Dependency Injection
└── config/              # Конфигурация
```

## 🎯 Применяемые паттерны

### Архитектурные

- **Clean Architecture** - Разделение на слои с зависимостями, направленными внутрь
- **Dependency Inversion** - Зависимость от абстракций, а не от конкретных реализаций

### Паттерны проектирования

- **Repository Pattern** - Абстракция доступа к данным
- **Factory Pattern** - Создание доменных сущностей
- **Dependency Injection** - Управление зависимостями через DI Container
- **Result Pattern** - Явная обработка ошибок без исключений
- **Singleton Pattern** - Database connection, Config service

### SOLID Принципы

- **S**ingle Responsibility - Каждый класс отвечает за одну вещь
- **O**pen/Closed - Открыт для расширения, закрыт для модификации
- **L**iskov Substitution - Использование интерфейсов
- **I**nterface Segregation - Маленькие, специализированные интерфейсы
- **D**ependency Inversion - Зависимость от абстракций

## 🔑 Основные возможности

- ✅ Регистрация пользователей с валидацией
- ✅ Аутентификация (Login/Logout)
- ✅ JWT токены (Access + Refresh)
- ✅ Хеширование паролей (bcrypt)
- ✅ Защита от брутфорса (блокировка после 5 попыток)
- ✅ Кеширование в Redis
- ✅ Валидация входных данных (Zod)
- ✅ Rate limiting
- ✅ CORS и Helmet для безопасности

## 📡 API Endpoints

### Public Endpoints

#### POST /api/auth/register

Регистрация нового пользователя

**Request:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### POST /api/auth/login

Вход в систему

**Request:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

#### POST /api/auth/refresh

Обновление access токена

**Request:**

```json
{
  "refreshToken": "eyJ..."
}
```

### Private Endpoints (требуют Authorization header)

#### POST /api/auth/logout

Выход из системы

**Headers:**

```
Authorization: Bearer <access_token>
```

#### GET /api/auth/me

Получение профиля текущего пользователя

## 🚀 Запуск

### Локально

```bash
# Установить зависимости
npm install

# Скопировать .env.example в .env
cp .env.example .env

# Запустить PostgreSQL и Redis
docker-compose up -d postgres redis

# Запустить в режиме разработки
npm run dev
```

### Docker

```bash
docker build -t auth-service .
docker run -p 3001:3001 --env-file .env auth-service
```

## 🧪 Тестирование

```bash
# Запустить тесты
npm test

# С покрытием
npm run test:coverage
```

## 📝 Переменные окружения

```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://user:pass@localhost:5432/db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_ROUNDS=12
```

## 🔒 Требования к паролю

- Минимум 8 символов
- Хотя бы одна заглавная буква
- Хотя бы одна строчная буква
- Хотя бы одна цифра
- Хотя бы один специальный символ

## 📊 База данных

### Users Table Schema

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
