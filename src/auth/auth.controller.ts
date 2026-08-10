import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AccessTokenGuard } from './access-token.guard';
import { CurrentAuth, type AuthContext } from './auth-context';
import { loginSchema, refreshSchema, registerSchema } from './auth.schemas';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() body: unknown, @Req() request: FastifyRequest) {
    return this.auth.register(registerSchema.parse(body), request.id);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: unknown, @Req() request: FastifyRequest) {
    return this.auth.login(loginSchema.parse(body), request.id);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() body: unknown, @Req() request: FastifyRequest) {
    const input = refreshSchema.parse(body);
    return this.auth.refresh(input.refresh_token, request.id);
  }

  @Post('logout')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @CurrentAuth() context: AuthContext,
    @Req() request: FastifyRequest,
  ): Promise<void> {
    await this.auth.revokeSession(
      context.sessionId,
      context.userId,
      request.id,
    );
  }
}
