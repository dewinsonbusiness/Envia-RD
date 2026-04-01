import { Module } from '@nestjs/common';
import { CustomerController } from './infrastructure/controllers/customer.controller';
import { RegisterCustomerUseCase } from './application/use-cases/register-customer.use-case';
import { UpdateCustomerUseCase } from './application/use-cases/update-customer.use-case';
import { PrismaCustomerRepository } from './infrastructure/repositories/prisma-customer.repository';
import { CUSTOMER_REPOSITORY } from './domain/repositories/customer-repository.interface';

@Module({
  controllers: [CustomerController],
  providers: [
    RegisterCustomerUseCase,
    UpdateCustomerUseCase,
    {
      provide: CUSTOMER_REPOSITORY,
      useClass: PrismaCustomerRepository,
    },
  ],
  exports: [CUSTOMER_REPOSITORY],
})
export class CrmModule {}
