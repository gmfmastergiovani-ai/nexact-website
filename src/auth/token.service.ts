import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  createHash,
  createPrivateKey,
  createPublicKey,
  randomBytes,
  randomUUID,
  sign,
  verify,
  type KeyObject,
} from 'node:crypto';
import { RUNTIME_CONFIG, type RuntimeConfig } from '../config/runtime-config';

interface AccessClaims {
  aud: string;
  exp: number;
  iat: number;
  iss: string;
  jti: string;
  sid: string;
  sub: string;
}

@Injectable()
export class TokenService {
  private readonly privateKey: KeyObject;
  private readonly publicKey: KeyObject;

  constructor(@Inject(RUNTIME_CONFIG) private readonly config: RuntimeConfig) {
    this.privateKey = createPrivateKey({
      key: Buffer.from(config.JWT_PRIVATE_KEY_BASE64, 'base64'),
      format: 'der',
      type: 'pkcs8',
    });
    this.publicKey = createPublicKey({
      key: Buffer.from(config.JWT_PUBLIC_KEY_BASE64, 'base64'),
      format: 'der',
      type: 'spki',
    });
  }

  issueAccessToken(userId: string, sessionId: string): string {
    const now = Math.floor(Date.now() / 1_000);
    const header = this.encode({
      alg: 'EdDSA',
      kid: this.config.JWT_KEY_ID,
      typ: 'JWT',
    });
    const payload = this.encode({
      aud: this.config.JWT_AUDIENCE,
      exp: now + this.config.ACCESS_TOKEN_TTL_SECONDS,
      iat: now,
      iss: this.config.JWT_ISSUER,
      jti: randomUUID(),
      sid: sessionId,
      sub: userId,
    } satisfies AccessClaims);
    const signingInput = `${header}.${payload}`;
    const signature = sign(null, Buffer.from(signingInput), this.privateKey);
    return `${signingInput}.${signature.toString('base64url')}`;
  }

  verifyAccessToken(token: string): AccessClaims {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
      throw new UnauthorizedException('Invalid access token');
    }

    try {
      const header = JSON.parse(this.decode(parts[0]).toString()) as {
        alg?: string;
        kid?: string;
        typ?: string;
      };
      const claims = JSON.parse(this.decode(parts[1]).toString()) as AccessClaims;
      const signature = this.decode(parts[2]);
      const valid =
        header.alg === 'EdDSA' &&
        header.kid === this.config.JWT_KEY_ID &&
        header.typ === 'JWT' &&
        verify(
          null,
          Buffer.from(`${parts[0]}.${parts[1]}`),
          this.publicKey,
          signature,
        );
      const now = Math.floor(Date.now() / 1_000);
      if (
        !valid ||
        claims.iss !== this.config.JWT_ISSUER ||
        claims.aud !== this.config.JWT_AUDIENCE ||
        claims.exp <= now ||
        claims.iat > now + 30 ||
        !claims.sub ||
        !claims.sid ||
        !claims.jti
      ) {
        throw new Error('claims');
      }
      return claims;
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
  }

  issueRefreshToken(): string {
    return randomBytes(48).toString('base64url');
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private encode(value: object): string {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  private decode(value: string): Buffer {
    const decoded = Buffer.from(value, 'base64url');
    if (decoded.toString('base64url') !== value) {
      throw new Error('Non-canonical base64url');
    }
    return decoded;
  }
}
