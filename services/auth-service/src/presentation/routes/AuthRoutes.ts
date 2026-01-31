/**
 * Presentation Layer - Auth Routes
 * Defines API endpoints for authentication
 */

import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { AuthMiddleware } from '../middleware/AuthMiddleware';
import {
  validate,
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from '../middleware/ValidationMiddleware';

export class AuthRoutes {
  private readonly router: Router;

  constructor(
    private readonly authController: AuthController,
    private readonly authMiddleware: AuthMiddleware,
  ) {
    this.router = Router();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    /**
     * @route   POST /api/auth/register
     * @desc    Register a new user
     * @access  Public
     */
    this.router.post(
      '/register',
      validate(registerSchema),
      this.authController.register.bind(this.authController),
    );

    /**
     * @route   POST /api/auth/login
     * @desc    Login user
     * @access  Public
     */
    this.router.post(
      '/login',
      validate(loginSchema),
      this.authController.login.bind(this.authController),
    );

    /**
     * @route   POST /api/auth/refresh
     * @desc    Refresh access token
     * @access  Public
     */
    this.router.post(
      '/refresh',
      validate(refreshTokenSchema),
      this.authController.refresh.bind(this.authController),
    );

    /**
     * @route   POST /api/auth/logout
     * @desc    Logout user
     * @access  Private
     */
    this.router.post(
      '/logout',
      this.authMiddleware.authenticate(),
      this.authController.logout.bind(this.authController),
    );

    /**
     * @route   GET /api/auth/me
     * @desc    Get current user profile
     * @access  Private
     */
    this.router.get(
      '/me',
      this.authMiddleware.authenticate(),
      this.authController.me.bind(this.authController),
    );
  }

  getRouter(): Router {
    return this.router;
  }
}
