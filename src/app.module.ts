import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { AuditModule } from './audit/audit.module';
import { RuntimeConfigModule } from './config/runtime-config.module';
import { DatabaseModule } from './database/database.module';
import { FeedbackModule } from './feedback/feedback.module';
import { HealthModule } from './health/health.module';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';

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
  ],
})
export class AppModule {}
