import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import type { RegisterInput } from './auth.schemas';

export interface UserRecord {
  created_at: Date;
  display_name: string | null;
  email_normalized: string;
  id: string;
  password_hash: string;
  status: string;
}

export interface SessionRecord {
  expires_at: Date;
  id: string;
  refresh_token_hash: string;
  revoked_at: Date | null;
  user_id: string;
}

@Injectable()
export class AuthRepository {
  constructor(private readonly database: DatabaseService) {}

  findUserByEmail(email: string): Promise<UserRecord | undefined> {
    return this.database
      .query<UserRecord>(
        `SELECT u.id, u.email_normalized, u.password_hash, u.status,
                u.created_at, p.display_name
           FROM users u
           LEFT JOIN profiles p ON p.user_id = u.id
          WHERE u.email_normalized = $1 AND u.deleted_at IS NULL`,
        [email],
      )
      .then((result) => result.rows[0]);
  }

  findUserById(id: string): Promise<UserRecord | undefined> {
    return this.database
      .query<UserRecord>(
        `SELECT u.id, u.email_normalized, u.password_hash, u.status,
                u.created_at, p.display_name
           FROM users u
           LEFT JOIN profiles p ON p.user_id = u.id
          WHERE u.id = $1 AND u.deleted_at IS NULL`,
        [id],
      )
      .then((result) => result.rows[0]);
  }

  async isLoginBlocked(subjectHash: string): Promise<boolean> {
    const result = await this.database.query(
      `SELECT 1 FROM auth_login_attempts
        WHERE subject_hash = $1 AND blocked_until > NOW()`,
      [subjectHash],
    );
    return result.rowCount === 1;
  }

  async recordLoginFailure(
    subjectHash: string,
    windowSeconds: number,
    maxAttempts: number,
    blockSeconds: number,
  ): Promise<void> {
    await this.database.query(
      `INSERT INTO auth_login_attempts
        (subject_hash, attempts, window_started_at, blocked_until, updated_at)
       VALUES ($1, 1, NOW(), NULL, NOW())
       ON CONFLICT (subject_hash) DO UPDATE SET
         attempts = CASE
           WHEN auth_login_attempts.window_started_at <= NOW() - ($2 * INTERVAL '1 second') THEN 1
           ELSE auth_login_attempts.attempts + 1
         END,
         window_started_at = CASE
           WHEN auth_login_attempts.window_started_at <= NOW() - ($2 * INTERVAL '1 second') THEN NOW()
           ELSE auth_login_attempts.window_started_at
         END,
         blocked_until = CASE
           WHEN (CASE
             WHEN auth_login_attempts.window_started_at <= NOW() - ($2 * INTERVAL '1 second') THEN 1
             ELSE auth_login_attempts.attempts + 1
           END) >= $3 THEN NOW() + ($4 * INTERVAL '1 second')
           ELSE auth_login_attempts.blocked_until
         END,
         updated_at = NOW()`,
      [subjectHash, windowSeconds, maxAttempts, blockSeconds],
    );
  }

  async clearLoginFailures(subjectHash: string): Promise<void> {
    await this.database.query(
      'DELETE FROM auth_login_attempts WHERE subject_hash = $1',
      [subjectHash],
    );
  }

  async createUser(
    id: string,
    input: RegisterInput,
    passwordHash: string,
  ): Promise<UserRecord> {
    return this.database.transaction(async (client) => {
      const now = new Date();
      const result = await client.query<UserRecord>(
        `INSERT INTO users
          (id, email_normalized, password_hash, status, locale, country_code,
           terms_version, terms_accepted_at, privacy_version, privacy_accepted_at,
           created_at, updated_at)
         VALUES ($1, $2, $3, 'pending', $4, $5, $6, $7, $8, $7, $7, $7)
         RETURNING id, email_normalized, password_hash, status, created_at,
                   NULL::varchar AS display_name`,
        [
          id,
          input.email.trim().toLowerCase(),
          passwordHash,
          input.locale,
          input.country_code ?? null,
          input.terms_version,
          now,
          input.privacy_version,
        ],
      );
      if (input.display_name) {
        await client.query(
          `INSERT INTO profiles (user_id, display_name, preferences, updated_at)
           VALUES ($1, $2, '{}'::jsonb, $3)`,
          [id, input.display_name, now],
        );
      }
      const user = result.rows[0];
      if (!user) throw new Error('User insert returned no row');
      user.display_name = input.display_name ?? null;
      return user;
    });
  }

  async createSession(input: {
    deviceId?: string;
    expiresAt: Date;
    id: string;
    refreshTokenHash: string;
    tokenFamilyId: string;
    userId: string;
  }): Promise<void> {
    await this.database.query(
      `INSERT INTO sessions
        (id, user_id, device_id, refresh_token_hash, token_family_id,
         created_at, last_seen_at, expires_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW(), $6)`,
      [
        input.id,
        input.userId,
        input.deviceId ?? null,
        input.refreshTokenHash,
        input.tokenFamilyId,
        input.expiresAt,
      ],
    );
  }

  rotateRefreshToken(
    currentHash: string,
    nextHash: string,
    nextExpiry: Date,
  ): Promise<SessionRecord | undefined> {
    return this.database.transaction(async (client) => {
      const session = await this.lockSession(client, currentHash);
      if (!session || session.revoked_at || session.expires_at <= new Date()) {
        return undefined;
      }
      await client.query(
        `UPDATE sessions
            SET refresh_token_hash = $1, expires_at = $2, last_seen_at = NOW()
          WHERE id = $3`,
        [nextHash, nextExpiry, session.id],
      );
      return session;
    });
  }

  async isSessionActive(id: string, userId: string): Promise<boolean> {
    const result = await this.database.query(
      `SELECT 1 FROM sessions
        WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL AND expires_at > NOW()`,
      [id, userId],
    );
    return result.rowCount === 1;
  }

  async revokeSession(id: string, userId: string): Promise<void> {
    await this.database.query(
      `UPDATE sessions SET revoked_at = COALESCE(revoked_at, NOW()),
                           revoke_reason = COALESCE(revoke_reason, 'logout')
        WHERE id = $1 AND user_id = $2`,
      [id, userId],
    );
  }

  private async lockSession(
    client: PoolClient,
    refreshTokenHash: string,
  ): Promise<SessionRecord | undefined> {
    const result = await client.query<SessionRecord>(
      `SELECT id, user_id, refresh_token_hash, expires_at, revoked_at
         FROM sessions WHERE refresh_token_hash = $1 FOR UPDATE`,
      [refreshTokenHash],
    );
    return result.rows[0];
  }
}
