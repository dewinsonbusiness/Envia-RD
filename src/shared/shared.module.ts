import { Global, Module } from '@nestjs/common';
import { PrismaService } from './infrastructure/database/prisma.service';
import { DomainEventBus } from './infrastructure/event-bus/event-emitter.bus';

@Global()
@Module({
  providers: [PrismaService, DomainEventBus],
  exports: [PrismaService, DomainEventBus],
})
export class SharedModule {}
