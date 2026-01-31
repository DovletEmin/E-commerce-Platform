/**
 * Dependency Injection Container
 * Implements Dependency Injection Pattern
 * Centralizes object creation and dependency management
 */

import { Pool } from 'pg';
import { IUserRepository } from '../domain/repositories/IUserRepository';
import { IPasswordService, ITokenService, ICacheService } from '../domain/services/IAuthServices';
import { PostgresUserRepository } from '../infrastructure/repositories/PostgresUserRepository';
import { BcryptPasswordService } from '../infrastructure/services/BcryptPasswordService';
import { JwtTokenService } from '../infrastructure/services/JwtTokenService';
import { RedisCacheService } from '../infrastructure/services/RedisCacheService';
import {
  RegisterUserUseCase,
  LoginUserUseCase,
  RefreshTokenUseCase,
  LogoutUseCase,
} from '../application/use-cases/AuthUseCases';
import { AuthController } from '../presentation/controllers/AuthController';
import { AuthMiddleware } from '../presentation/middleware/AuthMiddleware';

/**
 * Container for managing dependencies
 * Singleton Pattern
 */
export class Container {
  private static instance: Container;

  // Infrastructure
  private _userRepository?: IUserRepository;
  private _passwordService?: IPasswordService;
  private _tokenService?: ITokenService;
  private _cacheService?: ICacheService;

  // Use Cases
  private _registerUserUseCase?: RegisterUserUseCase;
  private _loginUserUseCase?: LoginUserUseCase;
  private _refreshTokenUseCase?: RefreshTokenUseCase;
  private _logoutUseCase?: LogoutUseCase;

  // Presentation
  private _authController?: AuthController;
  private _authMiddleware?: AuthMiddleware;

  private constructor(
    private readonly dbPool: Pool,
    private readonly config: ContainerConfig,
  ) {}

  static initialize(dbPool: Pool, config: ContainerConfig): Container {
    if (!Container.instance) {
      Container.instance = new Container(dbPool, config);
    }
    return Container.instance;
  }

  static getInstance(): Container {
    if (!Container.instance) {
      throw new Error('Container not initialized. Call initialize() first.');
    }
    return Container.instance;
  }

  // Infrastructure Layer
  get userRepository(): IUserRepository {
    if (!this._userRepository) {
      this._userRepository = new PostgresUserRepository(this.dbPool);
    }
    return this._userRepository;
  }

  get passwordService(): IPasswordService {
    if (!this._passwordService) {
      this._passwordService = new BcryptPasswordService(this.config.bcryptRounds);
    }
    return this._passwordService;
  }

  get tokenService(): ITokenService {
    if (!this._tokenService) {
      this._tokenService = new JwtTokenService(
        this.config.jwtSecret,
        this.config.jwtAccessExpiry,
        this.config.jwtRefreshExpiry,
      );
    }
    return this._tokenService;
  }

  get cacheService(): ICacheService {
    if (!this._cacheService) {
      this._cacheService = new RedisCacheService(this.config.redisUrl);
    }
    return this._cacheService;
  }

  // Application Layer
  get registerUserUseCase(): RegisterUserUseCase {
    if (!this._registerUserUseCase) {
      this._registerUserUseCase = new RegisterUserUseCase(
        this.userRepository,
        this.passwordService,
      );
    }
    return this._registerUserUseCase;
  }

  get loginUserUseCase(): LoginUserUseCase {
    if (!this._loginUserUseCase) {
      this._loginUserUseCase = new LoginUserUseCase(
        this.userRepository,
        this.passwordService,
        this.tokenService,
        this.cacheService,
      );
    }
    return this._loginUserUseCase;
  }

  get refreshTokenUseCase(): RefreshTokenUseCase {
    if (!this._refreshTokenUseCase) {
      this._refreshTokenUseCase = new RefreshTokenUseCase(
        this.userRepository,
        this.tokenService,
        this.cacheService,
      );
    }
    return this._refreshTokenUseCase;
  }

  get logoutUseCase(): LogoutUseCase {
    if (!this._logoutUseCase) {
      this._logoutUseCase = new LogoutUseCase(this.cacheService);
    }
    return this._logoutUseCase;
  }

  // Presentation Layer
  get authController(): AuthController {
    if (!this._authController) {
      this._authController = new AuthController(
        this.registerUserUseCase,
        this.loginUserUseCase,
        this.refreshTokenUseCase,
        this.logoutUseCase,
      );
    }
    return this._authController;
  }

  get authMiddleware(): AuthMiddleware {
    if (!this._authMiddleware) {
      this._authMiddleware = new AuthMiddleware(this.tokenService, this.userRepository);
    }
    return this._authMiddleware;
  }
}

export interface ContainerConfig {
  jwtSecret: string;
  jwtAccessExpiry: string;
  jwtRefreshExpiry: string;
  redisUrl: string;
  bcryptRounds: number;
}
