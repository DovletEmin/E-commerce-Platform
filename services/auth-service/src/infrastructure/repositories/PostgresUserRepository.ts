/**
 * Infrastructure Layer - PostgreSQL User Repository Implementation
 * Implements the IUserRepository interface
 * Following Repository Pattern and Adapter Pattern
 */

import { Pool } from 'pg';
import { User, UserProps } from '../../domain/entities/User';
import { IUserRepository, UserFilters } from '../../domain/repositories/IUserRepository';

/**
 * PostgreSQL implementation of User Repository
 * Adapter Pattern: Adapts PostgreSQL to our domain interface
 */
export class PostgresUserRepository implements IUserRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await this.pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToEntity(result.rows[0]);
  }

  async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await this.pool.query(query, [email.toLowerCase()]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToEntity(result.rows[0]);
  }

  async findAll(filters?: UserFilters): Promise<User[]> {
    let query = 'SELECT * FROM users WHERE 1=1';
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filters?.role) {
      query += ` AND role = $${paramIndex}`;
      params.push(filters.role);
      paramIndex++;
    }

    if (filters?.isActive !== undefined) {
      query += ` AND is_active = $${paramIndex}`;
      params.push(filters.isActive);
      paramIndex++;
    }

    if (filters?.emailVerified !== undefined) {
      query += ` AND email_verified = $${paramIndex}`;
      params.push(filters.emailVerified);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await this.pool.query(query, params);
    return result.rows.map((row) => this.mapToEntity(row));
  }

  async save(user: User): Promise<User> {
    const props = user.toPersistence();

    const query = `
      INSERT INTO users (
        id, email, password_hash, first_name, last_name, role,
        is_active, email_verified, login_attempts, locked_until,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const values = [
      props.id,
      props.email,
      props.passwordHash,
      props.firstName,
      props.lastName,
      props.role,
      props.isActive,
      props.emailVerified,
      props.loginAttempts,
      props.lockedUntil,
      props.createdAt,
      props.updatedAt,
    ];

    const result = await this.pool.query(query, values);
    return this.mapToEntity(result.rows[0]);
  }

  async update(user: User): Promise<User> {
    const props = user.toPersistence();

    const query = `
      UPDATE users SET
        email = $2,
        password_hash = $3,
        first_name = $4,
        last_name = $5,
        role = $6,
        is_active = $7,
        email_verified = $8,
        login_attempts = $9,
        locked_until = $10,
        updated_at = $11
      WHERE id = $1
      RETURNING *
    `;

    const values = [
      props.id,
      props.email,
      props.passwordHash,
      props.firstName,
      props.lastName,
      props.role,
      props.isActive,
      props.emailVerified,
      props.loginAttempts,
      props.lockedUntil,
      new Date(),
    ];

    const result = await this.pool.query(query, values);
    return this.mapToEntity(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    // Soft delete - just mark as inactive
    const query = 'UPDATE users SET is_active = false, updated_at = $2 WHERE id = $1';
    const result = await this.pool.query(query, [id, new Date()]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)';
    const result = await this.pool.query(query, [email.toLowerCase()]);
    return result.rows[0].exists;
  }

  /**
   * Map database row to User entity
   * Private helper method following Single Responsibility
   */
  private mapToEntity(row: Record<string, unknown>): User {
    const props: UserProps = {
      id: row.id as string,
      email: row.email as string,
      passwordHash: row.password_hash as string,
      firstName: row.first_name as string,
      lastName: row.last_name as string,
      role: row.role as string,
      isActive: row.is_active as boolean,
      emailVerified: row.email_verified as boolean,
      loginAttempts: row.login_attempts as number,
      lockedUntil: row.locked_until as Date | null,
      createdAt: row.created_at as Date,
      updatedAt: row.updated_at as Date,
    };

    return User.fromPersistence(props);
  }
}
