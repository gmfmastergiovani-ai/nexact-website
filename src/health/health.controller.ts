import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Controller('health')
export class HealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  health(): { status: 'ok'; timestamp: string } {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('live')
  live(): { status: 'ok'; timestamp: string } {
    return this.health();
  }

  @Get('ready')
  async ready(): Promise<{ status: 'ok'; timestamp: string }> {
    try {
      await this.database.assertReady();
      return this.health();
    } catch {
      throw new ServiceUnavailableException('Database is unavailable');
    }
  }

  @Get('startup')
  startup(): Promise<{ status: 'ok'; timestamp: string }> {
    return this.ready();
  }
}
