import { Module } from '@nestjs/common';
import { AccessTokenGuard } from './access-token.guard';
import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';

@Module({
  controllers: [AuthController],
  providers: [
    AccessTokenGuard,
    AuthRepository,
    AuthService,
    PasswordService,
    TokenService,
  ],
  exports: [AccessTokenGuard, AuthRepository, TokenService],
})
export class AuthModule {}
