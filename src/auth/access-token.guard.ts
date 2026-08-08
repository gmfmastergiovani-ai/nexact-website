import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AuthRepository } from './auth.repository';
import type { AuthenticatedRequest } from './auth-context';
import { TokenService } from './token.service';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly tokens: TokenService,
    private readonly repository: AuthRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Bearer token required');
    }
    const claims = this.tokens.verifyAccessToken(authorization.slice(7));
    if (!(await this.repository.isSessionActive(claims.sid, claims.sub))) {
      throw new UnauthorizedException('Session is not active');
    }
    (request as AuthenticatedRequest).auth = {
      userId: claims.sub,
      sessionId: claims.sid,
    };
    return true;
  }
}
