/**
 * Infrastructure Layer - Database Connection
 * PostgreSQL connection pool setup
 */

import { Pool } from 'pg';

export class DatabaseConnection {
  private static instance: Pool;

  static getInstance(databaseUrl: string): Pool {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new Pool({
        connectionString: databaseUrl,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      DatabaseConnection.instance.on('connect', () => {
        console.log('Database connected successfully');
      });

      DatabaseConnection.instance.on('error', (err: Error) => {
        console.error('Unexpected database error:', err);
      });
    }

    return DatabaseConnection.instance;
  }

  static async initializeSchema(pool: Pool): Promise<void> {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
        is_active BOOLEAN DEFAULT true,
        email_verified BOOLEAN DEFAULT false,
        login_attempts INTEGER DEFAULT 0,
        locked_until TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
      CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
    `;

    await pool.query(createTableQuery);
    console.log('Database schema initialized');
  }

  static async disconnect(): Promise<void> {
    if (DatabaseConnection.instance) {
      await DatabaseConnection.instance.end();
      console.log('Database disconnected');
    }
  }
}
