/**
 * Presentation Layer - Authentication Middleware
 * Validates JWT tokens and protects routes
 */

import { Request, Response, NextFunction } from 'express';
import { ITokenService } from '../../domain/services/IAuthServices';
import { IUserRepository } from '../../domain/repositories/IUserRepository';

export class AuthMiddleware {
  constructor(
    private readonly tokenService: ITokenService,
    private readonly userRepository: IUserRepository,
  ) {}

  /**
   * Verify JWT token and attach user to request
   */
  authenticate() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          res.status(401).json({
            success: false,
            error: 'No token provided',
          });
          return;
        }

        const token = authHeader.substring(7);

        try {
          const payload = this.tokenService.verifyAccessToken(token);

          // Optionally verify user still exists and is active
          const user = await this.userRepository.findById(payload.userId);
          if (!user || !user.isActive) {
            res.status(401).json({
              success: false,
              error: 'Invalid or expired token',
            });
            return;
          }

          // Attach user info to request
          (req as any).user = {
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
          };

          next();
        } catch (error) {
          res.status(401).json({
            success: false,
            error: 'Invalid or expired token',
          });
          return;
        }
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Authentication error',
        });
      }
    };
  }

  /**
   * Check if user has required role
   */
  authorize(...roles: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
      const user = (req as any).user;

      if (!user) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
        });
        return;
      }

      if (!roles.includes(user.role)) {
        res.status(403).json({
          success: false,
          error: 'Forbidden: Insufficient permissions',
        });
        return;
      }

      next();
    };
  }
}
