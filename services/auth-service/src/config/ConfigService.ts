/**
 * Configuration Management
 * Loads and validates environment variables
 */

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().min(1, 'REDIS_URL is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('1h'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  BCRYPT_ROUNDS: z.string().transform(Number).default('12'),
});

type Config = z.infer<typeof configSchema>;

class ConfigService {
  private static instance: Config;

  static load(): Config {
    if (!ConfigService.instance) {
      try {
        ConfigService.instance = configSchema.parse(process.env);
      } catch (error) {
        if (error instanceof z.ZodError) {
          console.error('Configuration validation failed:');
          error.errors.forEach((err) => {
            console.error(`- ${err.path.join('.')}: ${err.message}`);
          });
          process.exit(1);
        }
        throw error;
      }
    }
    return ConfigService.instance;
  }

  static get(): Config {
    if (!ConfigService.instance) {
      throw new Error('Config not loaded. Call load() first.');
    }
    return ConfigService.instance;
  }
}

export { ConfigService, Config };
