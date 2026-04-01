import { Module } from '@nestjs/common';
import { QuotationController } from './infrastructure/controllers/quotation.controller';
import { CalculateQuotationUseCase } from './application/use-cases/calculate-quotation.use-case';
import { FinanceEventsListener } from './infrastructure/listeners/finance-events.listener';
import { QUOTATION_REPOSITORY } from './domain/repositories/quotation-repository.interface';

// TODO: Crear PrismaQuotationRepository cuando se implemente persistencia completa
const MockQuotationRepository = {
  provide: QUOTATION_REPOSITORY,
  useValue: {
    findById: async () => null,
    findByPackageId: async () => null,
    findByCustomerId: async () => [],
    save: async (q: any) => q,
    update: async (q: any) => q,
  },
};

@Module({
  controllers: [QuotationController],
  providers: [
    CalculateQuotationUseCase,
    MockQuotationRepository,
    FinanceEventsListener,
  ],
  exports: [QUOTATION_REPOSITORY],
})
export class FinanceModule {}
