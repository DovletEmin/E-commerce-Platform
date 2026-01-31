/**
 * Application Layer - Use Cases
 * Contains application-specific business rules
 * Orchestrates the flow of data to and from entities
 * Following Single Responsibility Principle
 */

import { User, UserRole } from '../../domain/entities/User';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { IPasswordService, ITokenService, ICacheService } from '../../domain/services/IAuthServices';

/**
 * Result pattern for better error handling
 */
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

/**
 * Register User Use Case
 * Implements Single Responsibility Principle
 */
export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordService: IPasswordService,
  ) {}

  async execute(dto: RegisterUserDTO): Promise<Result<User>> {
    try {
      // Validate password strength
      if (!this.passwordService.validate(dto.password)) {
        return Result.fail('Password does not meet security requirements');
      }

      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(dto.email);
      if (existingUser) {
        return Result.fail('User with this email already exists');
      }

      // Hash password
      const passwordHash = await this.passwordService.hash(dto.password);

      // Create user entity
      const user = User.create(
        dto.email,
        passwordHash,
        dto.firstName,
        dto.lastName,
        dto.role,
      );

      // Save to repository
      const savedUser = await this.userRepository.save(user);

      return Result.ok(savedUser);
    } catch (error) {
      return Result.fail(error instanceof Error ? error.message : 'Registration failed');
    }
  }
}

export interface RegisterUserDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

/**
 * Login User Use Case
 */
export class LoginUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordService: IPasswordService,
    private readonly tokenService: ITokenService,
    private readonly cacheService: ICacheService,
  ) {}

  async execute(dto: LoginUserDTO): Promise<Result<LoginResult>> {
    try {
      // Find user by email
      const user = await this.userRepository.findByEmail(dto.email);
      
      // Constant-time check to prevent timing attacks
      // Always hash password even if user doesn't exist
      const dummyHash = '$2a$12$dummyhashtopreventtimingattack1234567890123456789012';
      const passwordToCheck = user ? user.passwordHash : dummyHash;
      
      if (!user) {
        // Hash password anyway to prevent timing attack
        await this.passwordService.compare(dto.password, dummyHash);
        return Result.fail('Invalid email or password');
      }

      // Check if account is locked
      if (user.isLocked) {
        return Result.fail('Account is temporarily locked. Please try again later.');
      }

      // Check if account is active
      if (!user.isActive) {
        return Result.fail('Account is deactivated. Please contact support.');
      }

      // Verify password
      const isPasswordValid = await this.passwordService.compare(dto.password, user.passwordHash);

      if (!isPasswordValid) {
        user.incrementLoginAttempts();
        await this.userRepository.update(user);
        return Result.fail('Invalid email or password');
      }

      // Reset login attempts on successful login
      user.resetLoginAttempts();
      await this.userRepository.update(user);

      // Generate tokens
      const accessToken = this.tokenService.generateAccessToken(user.id, user.email, user.role);
      const refreshToken = this.tokenService.generateRefreshToken(user.id);

      // Store refresh token in cache
      await this.cacheService.set(`refresh:${user.id}`, refreshToken, 30 * 24 * 60 * 60); // 30 days

      return Result.ok({
        user: user.toDTO(),
        accessToken,
        refreshToken,
      });
    } catch (error) {
      return Result.fail(error instanceof Error ? error.message : 'Login failed');
    }
  }
}

export interface LoginUserDTO {
  email: string;
  password: string;
}

export interface LoginResult {
  user: ReturnType<User['toDTO']>;
  accessToken: string;
  refreshToken: string;
}

/**
 * Refresh Token Use Case
 */
export class RefreshTokenUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenService: ITokenService,
    private readonly cacheService: ICacheService,
  ) {}

  async execute(refreshToken: string): Promise<Result<TokenResult>> {
    try {
      // Verify refresh token
      const payload = this.tokenService.verifyRefreshToken(refreshToken);

      // Check if token exists in cache
      const cachedToken = await this.cacheService.get<string>(`refresh:${payload.userId}`);
      if (cachedToken !== refreshToken) {
        return Result.fail('Invalid refresh token');
      }

      // Get user
      const user = await this.userRepository.findById(payload.userId);
      if (!user || !user.isActive) {
        return Result.fail('User not found or inactive');
      }

      // Generate new access token
      const accessToken = this.tokenService.generateAccessToken(user.id, user.email, user.role);

      return Result.ok({ accessToken });
    } catch (error) {
      return Result.fail('Token refresh failed');
    }
  }
}

export interface TokenResult {
  accessToken: string;
}

/**
 * Logout Use Case
 */
export class LogoutUseCase {
  constructor(private readonly cacheService: ICacheService) {}

  async execute(userId: string): Promise<Result<void>> {
    try {
      // Remove refresh token from cache
      await this.cacheService.delete(`refresh:${userId}`);
      return Result.ok(undefined);
    } catch (error) {
      return Result.fail('Logout failed');
    }
  }
}
