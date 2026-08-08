import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { DatabaseError } from 'pg';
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
    @Inject(RUNTIME_CONFIG) private readonly config: RuntimeConfig,
  ) {}

  async register(input: RegisterInput): Promise<ReturnType<typeof toPublicUser>> {
    const passwordHash = await this.passwords.hash(input.password);
    try {
      const user = await this.repository.createUser(
        randomUUID(),
        input,
        passwordHash,
      );
      return toPublicUser(user);
    } catch (error) {
      if ((error as DatabaseError).code === '23505') {
        throw new ConflictException('Account already exists');
      }
      throw error;
    }
  }

  async login(input: LoginInput): Promise<TokenPair> {
    const user = await this.repository.findUserByEmail(
      input.email.trim().toLowerCase(),
    );
    if (
      !user ||
      !['pending', 'active'].includes(user.status) ||
      !(await this.passwords.verify(user.password_hash, input.password))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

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
    return this.pair(user.id, sessionId, refreshToken);
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    const nextToken = this.tokens.issueRefreshToken();
    const session = await this.repository.rotateRefreshToken(
      this.tokens.hashRefreshToken(refreshToken),
      this.tokens.hashRefreshToken(nextToken),
      this.refreshExpiry(),
    );
    if (!session) throw new UnauthorizedException('Invalid refresh token');
    return this.pair(session.user_id, session.id, nextToken);
  }

  revokeSession(sessionId: string, userId: string): Promise<void> {
    return this.repository.revokeSession(sessionId, userId);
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
