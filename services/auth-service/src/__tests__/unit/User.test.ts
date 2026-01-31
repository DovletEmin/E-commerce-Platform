/**
 * Unit Tests - User Entity
 */

import { User, UserRole } from '../../domain/entities/User';

describe('User Entity', () => {
  describe('Factory Methods', () => {
    it('should create a new user with valid data', () => {
      const user = User.create(
        'test@example.com',
        'hashedPassword123',
        'John',
        'Doe',
        UserRole.CUSTOMER
      );

      expect(user.email).toBe('test@example.com');
      expect(user.firstName).toBe('John');
      expect(user.lastName).toBe('Doe');
      expect(user.role).toBe(UserRole.CUSTOMER);
      expect(user.isActive).toBe(true);
      expect(user.emailVerified).toBe(false);
      expect(user.loginAttempts).toBe(0);
    });

    it('should trim and lowercase email', () => {
      const user = User.create(
        '  TEST@EXAMPLE.COM  ',
        'hashedPassword123',
        'John',
        'Doe'
      );

      expect(user.email).toBe('test@example.com');
    });

    it('should trim names', () => {
      const user = User.create(
        'test@example.com',
        'hashedPassword123',
        '  John  ',
        '  Doe  '
      );

      expect(user.firstName).toBe('John');
      expect(user.lastName).toBe('Doe');
    });

    it('should throw error for invalid email', () => {
      expect(() => {
        User.create('invalid-email', 'hash', 'John', 'Doe');
      }).toThrow('Invalid email address');
    });

    it('should throw error for short first name', () => {
      expect(() => {
        User.create('test@example.com', 'hash', 'J', 'Doe');
      }).toThrow('First name must be at least 2 characters');
    });

    it('should throw error for short last name', () => {
      expect(() => {
        User.create('test@example.com', 'hash', 'John', 'D');
      }).toThrow('Last name must be at least 2 characters');
    });
  });

  describe('Business Logic', () => {
    let user: User;

    beforeEach(() => {
      user = User.create(
        'test@example.com',
        'hashedPassword123',
        'John',
        'Doe'
      );
    });

    it('should verify email', () => {
      user.verifyEmail();
      expect(user.emailVerified).toBe(true);
    });

    it('should deactivate user', () => {
      user.deactivate();
      expect(user.isActive).toBe(false);
    });

    it('should activate user', () => {
      user.deactivate();
      user.activate();
      expect(user.isActive).toBe(true);
    });

    it('should increment login attempts', () => {
      user.incrementLoginAttempts();
      expect(user.loginAttempts).toBe(1);
    });

    it('should lock account after 5 failed attempts', () => {
      for (let i = 0; i < 5; i++) {
        user.incrementLoginAttempts();
      }
      expect(user.isLocked).toBe(true);
    });

    it('should reset login attempts', () => {
      user.incrementLoginAttempts();
      user.incrementLoginAttempts();
      user.resetLoginAttempts();
      expect(user.loginAttempts).toBe(0);
      expect(user.isLocked).toBe(false);
    });

    it('should update password', () => {
      const newHash = 'newHashedPassword456';
      user.updatePassword(newHash);
      expect(user.passwordHash).toBe(newHash);
    });

    it('should update profile', () => {
      user.updateProfile('Jane', 'Smith');
      expect(user.firstName).toBe('Jane');
      expect(user.lastName).toBe('Smith');
    });

    it('should return full name', () => {
      expect(user.fullName).toBe('John Doe');
    });
  });

  describe('DTO Conversion', () => {
    it('should convert to DTO without sensitive data', () => {
      const user = User.create(
        'test@example.com',
        'hashedPassword123',
        'John',
        'Doe'
      );

      const dto = user.toDTO();

      expect(dto).toHaveProperty('id');
      expect(dto).toHaveProperty('email');
      expect(dto).toHaveProperty('firstName');
      expect(dto).toHaveProperty('lastName');
      expect(dto).toHaveProperty('role');
      expect(dto).not.toHaveProperty('passwordHash');
      expect(dto).not.toHaveProperty('loginAttempts');
    });
  });
});
