/**
 * Domain Layer - User Entity
 * Represents the core business logic and rules for a User
 * Following Domain-Driven Design principles
 */

import { randomUUID } from 'crypto';

export interface UserProps {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  loginAttempts: number;
  lockedUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  SELLER = 'SELLER',
}

/**
 * User Entity - Rich Domain Model
 * Contains business logic and invariants
 */
export class User {
  private constructor(private props: UserProps) {
    this.validate();
  }

  /**
   * Factory method for creating a new user
   * Implements Factory Pattern
   */
  static create(
    email: string,
    passwordHash: string,
    firstName: string,
    lastName: string,
    role: UserRole = UserRole.CUSTOMER,
  ): User {
    return new User({
      id: randomUUID(),
      email: email.toLowerCase().trim(),
      passwordHash,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role,
      isActive: true,
      emailVerified: false,
      loginAttempts: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Factory method for reconstructing user from persistence
   */
  static fromPersistence(props: UserProps): User {
    return new User(props);
  }

  private validate(): void {
    if (!this.props.email || !this.isValidEmail(this.props.email)) {
      throw new Error('Invalid email address');
    }

    if (!this.props.firstName || this.props.firstName.length < 2) {
      throw new Error('First name must be at least 2 characters');
    }

    if (!this.props.lastName || this.props.lastName.length < 2) {
      throw new Error('Last name must be at least 2 characters');
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get firstName(): string {
    return this.props.firstName;
  }

  get lastName(): string {
    return this.props.lastName;
  }

  get fullName(): string {
    return `${this.props.firstName} ${this.props.lastName}`;
  }

  get role(): UserRole {
    return this.props.role;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get emailVerified(): boolean {
    return this.props.emailVerified;
  }

  get loginAttempts(): number {
    return this.props.loginAttempts;
  }

  get isLocked(): boolean {
    if (!this.props.lockedUntil) return false;
    return new Date() < this.props.lockedUntil;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // Business logic methods
  verifyEmail(): void {
    this.props.emailVerified = true;
    this.props.updatedAt = new Date();
  }

  deactivate(): void {
    this.props.isActive = false;
    this.props.updatedAt = new Date();
  }

  activate(): void {
    this.props.isActive = true;
    this.props.updatedAt = new Date();
  }

  incrementLoginAttempts(): void {
    this.props.loginAttempts += 1;
    this.props.updatedAt = new Date();

    // Lock account after 5 failed attempts for 15 minutes
    if (this.props.loginAttempts >= 5) {
      this.props.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
    }
  }

  resetLoginAttempts(): void {
    this.props.loginAttempts = 0;
    this.props.lockedUntil = undefined;
    this.props.updatedAt = new Date();
  }

  updatePassword(newPasswordHash: string): void {
    this.props.passwordHash = newPasswordHash;
    this.props.updatedAt = new Date();
  }

  updateProfile(firstName?: string, lastName?: string): void {
    if (firstName) {
      this.props.firstName = firstName.trim();
    }
    if (lastName) {
      this.props.lastName = lastName.trim();
    }
    this.props.updatedAt = new Date();
    this.validate();
  }

  /**
   * Convert to plain object for persistence
   */
  toPersistence(): UserProps {
    return { ...this.props };
  }

  /**
   * Convert to DTO for API responses (without sensitive data)
   */
  toDTO() {
    return {
      id: this.props.id,
      email: this.props.email,
      firstName: this.props.firstName,
      lastName: this.props.lastName,
      role: this.props.role,
      isActive: this.props.isActive,
      emailVerified: this.props.emailVerified,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
