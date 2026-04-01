import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule } from '@nestjs/config';
import { SharedModule } from './shared/shared.module';
import { IamModule } from './modules/iam/iam.module';
import { CrmModule } from './modules/crm/crm.module';
import { WarehouseModule } from './modules/warehouse/warehouse.module';
import { FinanceModule } from './modules/finance/finance.module';

@Module({
  imports: [
    // Config global (.env)
    ConfigModule.forRoot({ isGlobal: true }),

    // Event Bus para comunicacion entre Bounded Contexts
    EventEmitterModule.forRoot(),

    // Shared Kernel (PrismaService, DomainEventBus) - @Global
    SharedModule,

    // Bounded Contexts
    IamModule,
    CrmModule,
    WarehouseModule,
    FinanceModule,
    // TODO: ShippingModule,
    // TODO: SupportModule,
    // TODO: OperationsModule,
  ],
})
export class AppModule {}
