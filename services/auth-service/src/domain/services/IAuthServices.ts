/**
 * Domain Layer - Service Interfaces
 * Define contracts for domain services
 */

import { User } from '../entities/User';

/**
 * Password hashing service interface
 * Abstraction for password encryption
 */
export interface IPasswordService {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
  validate(password: string): boolean;
}

/**
 * Token service interface
 * Abstraction for JWT token operations
 */
export interface ITokenService {
  generateAccessToken(userId: string, email: string, role: string): string;
  generateRefreshToken(userId: string): string;
  verifyAccessToken(token: string): TokenPayload;
  verifyRefreshToken(token: string): TokenPayload;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

/**
 * Cache service interface
 * Abstraction for caching operations
 */
export interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}
