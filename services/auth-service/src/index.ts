/**
 * Entry Point - Auth Service
 * Bootstraps and starts the application
 */

import { ConfigService } from './config/ConfigService';
import { DatabaseConnection } from './infrastructure/database/DatabaseConnection';
import { Container } from './di/Container';
import { App } from './App';

/**
 * Bootstrap function
 * Initializes all dependencies and starts the server
 */
async function bootstrap(): Promise<void> {
  try {
    console.log('Starting Auth Service...');

    // Load configuration
    const config = ConfigService.load();
    console.log(`Environment: ${config.NODE_ENV}`);

    // Initialize database
    const dbPool = DatabaseConnection.getInstance(config.DATABASE_URL);
    await DatabaseConnection.initializeSchema(dbPool);

    // Initialize dependency injection container
    const container = Container.initialize(dbPool, {
      jwtSecret: config.JWT_SECRET,
      jwtAccessExpiry: config.JWT_EXPIRES_IN,
      jwtRefreshExpiry: config.JWT_REFRESH_EXPIRES_IN,
      redisUrl: config.REDIS_URL,
      bcryptRounds: config.BCRYPT_ROUNDS,
    });

    // Create and start Express application
    const app = new App(container);
    const expressApp = app.getApp();

    const server = expressApp.listen(config.PORT, () => {
      console.log(`✅ Auth Service running on port ${config.PORT}`);
      console.log(`📡 Health check: http://localhost:${config.PORT}/health`);
      console.log(`🔐 API endpoint: http://localhost:${config.PORT}/api/auth`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        console.log('HTTP server closed');

        try {
          await DatabaseConnection.disconnect();
          const cacheService = container.cacheService as any;
          if (cacheService.disconnect) {
            await cacheService.disconnect();
          }
          console.log('All connections closed');
          process.exit(0);
        } catch (error) {
          console.error('Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 30 seconds (increased from 10)
      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('Failed to start Auth Service:', error);
    process.exit(1);
  }
}

// Start the application
bootstrap();
