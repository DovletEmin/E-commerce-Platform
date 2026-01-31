/**
 * Infrastructure Layer - Password Service Implementation
 * Implements IPasswordService using bcryptjs
 */

import bcrypt from 'bcryptjs';
import { IPasswordService } from '../../domain/services/IAuthServices';

export class BcryptPasswordService implements IPasswordService {
  private readonly saltRounds: number;

  constructor(saltRounds: number = 12) {
    this.saltRounds = saltRounds;
  }

  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Validate password strength
   * Must contain at least:
   * - 8 characters
   * - 1 uppercase letter
   * - 1 lowercase letter
   * - 1 number
   * - 1 special character
   */
  validate(password: string): boolean {
    if (password.length < 8) {
      return false;
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    return hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
  }
}
