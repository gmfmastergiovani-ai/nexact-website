import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { AuditModule } from './audit/audit.module';
import { RuntimeConfigModule } from './config/runtime-config.module';
import { DatabaseModule } from './database/database.module';
import { FeedbackModule } from './feedback/feedback.module';
import { HealthModule } from './health/health.module';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';
import { FounderModule } from './founders/founder.module';

@Module({
  imports: [
    RuntimeConfigModule,
    DatabaseModule,
    AuditModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    FeedbackModule,
    HealthModule,
    FounderModule,
  ],
})
export class AppModule {}
