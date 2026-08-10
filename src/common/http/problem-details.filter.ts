import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ExceptionFilter,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<FastifyRequest>();
    const response = context.getResponse<FastifyReply>();
    const requestId = request.id || randomUUID();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal Server Error';
    let detail = 'An unexpected error occurred.';
    let code = 'internal_error';
    let errors: unknown[] | undefined;

    if (exception instanceof ZodError) {
      status = HttpStatus.UNPROCESSABLE_ENTITY;
      title = 'Validation failed';
      detail = 'The request contains invalid data.';
      code = 'validation_failed';
      errors = exception.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      title = HttpStatus[status] ?? 'Request failed';
      const body = exception.getResponse();
      detail = typeof body === 'string' ? body : exception.message;
      code = `http_${status}`;
    }

    if (Number(status) >= 500) {
      this.logger.error({
        code,
        error:
          exception instanceof Error ? exception.message : 'Unknown exception',
        method: request.method,
        requestId,
        url: request.url,
      });
    }

    void response.status(status).type('application/problem+json').send({
      type: `https://docs.nexact.example/problems/${code}`,
      title,
      status,
      detail,
      instance: request.url,
      code,
      request_id: requestId,
      ...(errors ? { errors } : {}),
    });
  }
}
