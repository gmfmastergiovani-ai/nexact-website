import { Controller, Get, NotFoundException, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { CurrentAuth, type AuthContext } from '../auth/auth-context';
import { AuthRepository } from '../auth/auth.repository';
import { toPublicUser } from '../auth/auth.service';

@Controller('users')
@UseGuards(AccessTokenGuard)
export class UsersController {
  constructor(private readonly users: AuthRepository) {}

  @Get('me')
  async me(@CurrentAuth() context: AuthContext) {
    const user = await this.users.findUserById(context.userId);
    if (!user) throw new NotFoundException('User not found');
    return toPublicUser(user);
  }
}
