/**
 * Infrastructure Layer - JWT Token Service Implementation
 * Implements ITokenService using jsonwebtoken
 */

import jwt from 'jsonwebtoken';
import { ITokenService, TokenPayload } from '../../domain/services/IAuthServices';

export class JwtTokenService implements ITokenService {
  constructor(
    private readonly jwtSecret: string,
    private readonly accessTokenExpiry: string = '1h',
    private readonly refreshTokenExpiry: string = '30d',
  ) {}

  generateAccessToken(userId: string, email: string, role: string): string {
    const payload: TokenPayload = {
      userId,
      email,
      role,
    };

    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.accessTokenExpiry,
      issuer: 'auth-service',
      audience: 'ecommerce-api',
    } as jwt.SignOptions);
  }

  generateRefreshToken(userId: string): string {
    return jwt.sign({ userId }, this.jwtSecret, {
      expiresIn: this.refreshTokenExpiry,
      issuer: 'auth-service',
      audience: 'ecommerce-api',
    } as jwt.SignOptions);
  }

  verifyAccessToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.jwtSecret, {
        issuer: 'auth-service',
        audience: 'ecommerce-api',
      }) as TokenPayload;

      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.jwtSecret, {
        issuer: 'auth-service',
        audience: 'ecommerce-api',
      }) as TokenPayload;

      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }
}
