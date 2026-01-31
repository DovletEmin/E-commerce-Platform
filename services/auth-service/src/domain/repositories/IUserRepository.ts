/**
 * Domain Layer - Repository Interface
 * Defines the contract for User data access
 * Following Repository Pattern and Dependency Inversion Principle
 */

import { User } from '../entities/User';

/**
 * IUserRepository defines the contract for user persistence
 * This is an interface (abstraction), not an implementation
 * Following Dependency Inversion Principle (SOLID)
 */
export interface IUserRepository {
  /**
   * Find user by unique identifier
   */
  findById(id: string): Promise<User | null>;

  /**
   * Find user by email address
   */
  findByEmail(email: string): Promise<User | null>;

  /**
   * Find all users with optional filters
   */
  findAll(filters?: UserFilters): Promise<User[]>;

  /**
   * Save a new user
   */
  save(user: User): Promise<User>;

  /**
   * Update an existing user
   */
  update(user: User): Promise<User>;

  /**
   * Delete a user (soft delete recommended)
   */
  delete(id: string): Promise<boolean>;

  /**
   * Check if email already exists
   */
  existsByEmail(email: string): Promise<boolean>;
}

export interface UserFilters {
  role?: string;
  isActive?: boolean;
  emailVerified?: boolean;
}
