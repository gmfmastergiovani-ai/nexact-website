import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FounderAccess, PERSON_IDENTITY, PlatformPersonAdapter } from './founder-identity';
import { FounderService } from './founder.service';
import { FounderAdminController, FounderController } from './founder.controller';
import { FounderOutbox } from './founder-outbox';
@Module({imports:[AuthModule],controllers:[FounderAdminController,FounderController],
 providers:[FounderService,FounderAccess,PlatformPersonAdapter,{provide:PERSON_IDENTITY,useExisting:PlatformPersonAdapter},FounderOutbox]})
export class FounderModule {}
