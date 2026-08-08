import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { parseRuntimeConfig, RUNTIME_CONFIG } from './runtime-config';

@Global()
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  providers: [
    {
      provide: RUNTIME_CONFIG,
      useFactory: () => parseRuntimeConfig(),
    },
  ],
  exports: [RUNTIME_CONFIG],
})
export class RuntimeConfigModule {}
