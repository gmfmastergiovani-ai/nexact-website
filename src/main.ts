import helmet from '@fastify/helmet';
import { trustedProxy } from './config/trusted-proxy';
import rateLimit from '@fastify/rate-limit';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { randomUUID } from 'node:crypto';
import { AppModule } from './app.module';
import { ProblemDetailsFilter } from './common/http/problem-details.filter';
import { parseRuntimeConfig } from './config/runtime-config';

async function bootstrap(): Promise<void> {
  const config = parseRuntimeConfig();
  const adapter = new FastifyAdapter({
    logger: config.NODE_ENV !== 'test',
    genReqId: () => randomUUID(),
    trustProxy: trustedProxy(process.env.TRUSTED_PROXY_CIDRS),
  });
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    adapter,
  );
  await app.register(helmet);
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });
  app.setGlobalPrefix('v1');
  app.useGlobalFilters(new ProblemDetailsFilter());
  app.enableShutdownHooks();
  await app.listen(config.PORT, process.env.HOST ?? '0.0.0.0');
  Logger.log(`NEXACT Platform API listening on port ${config.PORT}`, 'Bootstrap');
}

void bootstrap();
