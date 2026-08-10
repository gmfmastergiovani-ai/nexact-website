import {
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, randomUUID } from 'node:crypto';
import type { DatabaseError } from 'pg';
import { AuditService } from '../audit/audit.service';
import { RUNTIME_CONFIG, type RuntimeConfig } from '../config/runtime-config';
import type { LoginInput, RegisterInput } from './auth.schemas';
import { AuthRepository, type UserRecord } from './auth.repository';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';

export interface TokenPair {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  token_type: 'Bearer';
}

@Injectable()
export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly audit: AuditService,
    @Inject(RUNTIME_CONFIG) private readonly config: RuntimeConfig,
  ) {}

  async register(
    input: RegisterInput,
    correlationId?: string,
  ): Promise<ReturnType<typeof toPublicUser>> {
    const passwordHash = await this.passwords.hash(input.password);
    try {
      const user = await this.repository.createUser(
        randomUUID(),
        input,
        passwordHash,
      );
      await this.audit.record({
        action: 'auth.register',
        actorId: user.id,
        correlationId,
        outcome: 'success',
        resourceId: user.id,
        resourceType: 'user',
      });
      return toPublicUser(user);
    } catch (error) {
      if ((error as DatabaseError).code === '23505') {
        await this.audit.record({
          action: 'auth.register',
          correlationId,
          outcome: 'failure',
          reason: 'account_exists',
          resourceType: 'user',
        });
        throw new ConflictException('Account already exists');
      }
      throw error;
    }
  }

  async login(input: LoginInput, correlationId?: string): Promise<TokenPair> {
    const email = input.email.trim().toLowerCase();
    const subjectHash = createHmac('sha256', this.config.PASSWORD_PEPPER)
      .update(email)
      .digest('hex');
    if (await this.repository.isLoginBlocked(subjectHash)) {
      await this.audit.record({
        action: 'auth.login',
        correlationId,
        outcome: 'failure',
        reason: 'temporarily_blocked',
        resourceType: 'session',
      });
      throw new HttpException(
        'Too many login attempts',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    const user = await this.repository.findUserByEmail(
      email,
    );
    const passwordValid = await this.passwords.verifyForLogin(
      user?.password_hash,
      input.password,
    );
    if (
      !user ||
      !['pending', 'active'].includes(user.status) ||
      !passwordValid
    ) {
      await this.repository.recordLoginFailure(
        subjectHash,
        this.config.LOGIN_WINDOW_SECONDS,
        this.config.LOGIN_MAX_ATTEMPTS,
        this.config.LOGIN_BLOCK_SECONDS,
      );
      await this.audit.record({
        action: 'auth.login',
        actorId: user?.id,
        correlationId,
        outcome: 'failure',
        reason: 'invalid_credentials',
        resourceId: user?.id,
        resourceType: 'session',
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.repository.clearLoginFailures(subjectHash);

    const sessionId = randomUUID();
    const refreshToken = this.tokens.issueRefreshToken();
    await this.repository.createSession({
      id: sessionId,
      userId: user.id,
      deviceId: input.device_id,
      refreshTokenHash: this.tokens.hashRefreshToken(refreshToken),
      tokenFamilyId: randomUUID(),
      expiresAt: this.refreshExpiry(),
    });
    await this.audit.record({
      action: 'auth.login',
      actorId: user.id,
      correlationId,
      outcome: 'success',
      resourceId: sessionId,
      resourceType: 'session',
    });
    return this.pair(user.id, sessionId, refreshToken);
  }

  async refresh(refreshToken: string, correlationId?: string): Promise<TokenPair> {
    const nextToken = this.tokens.issueRefreshToken();
    const session = await this.repository.rotateRefreshToken(
      this.tokens.hashRefreshToken(refreshToken),
      this.tokens.hashRefreshToken(nextToken),
      this.refreshExpiry(),
    );
    if (!session) {
      await this.audit.record({
        action: 'auth.refresh',
        correlationId,
        outcome: 'failure',
        reason: 'invalid_refresh_token',
        resourceType: 'session',
      });
      throw new UnauthorizedException('Invalid refresh token');
    }
    await this.audit.record({
      action: 'auth.refresh',
      actorId: session.user_id,
      correlationId,
      outcome: 'success',
      resourceId: session.id,
      resourceType: 'session',
    });
    return this.pair(session.user_id, session.id, nextToken);
  }

  async revokeSession(
    sessionId: string,
    userId: string,
    correlationId?: string,
  ): Promise<void> {
    await this.repository.revokeSession(sessionId, userId);
    await this.audit.record({
      action: 'auth.logout',
      actorId: userId,
      correlationId,
      outcome: 'success',
      resourceId: sessionId,
      resourceType: 'session',
    });
  }

  private pair(userId: string, sessionId: string, refreshToken: string): TokenPair {
    return {
      access_token: this.tokens.issueAccessToken(userId, sessionId),
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: this.config.ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  private refreshExpiry(): Date {
    return new Date(Date.now() + this.config.REFRESH_TOKEN_TTL_SECONDS * 1_000);
  }
}

export function toPublicUser(user: UserRecord): {
  created_at: string;
  display_name: string | null;
  email: string;
  id: string;
  status: string;
} {
  return {
    id: user.id,
    email: user.email_normalized,
    status: user.status,
    display_name: user.display_name,
    created_at: user.created_at.toISOString(),
  };
}
