import { Module } from '@nestjs/common';
import { PackageController } from './infrastructure/controllers/package.controller';
import { ReceivePackageUseCase } from './application/use-cases/receive-package.use-case';
import { PrismaPackageRepository } from './infrastructure/repositories/prisma-package.repository';
import { PackageEventsListener } from './infrastructure/listeners/package-events.listener';
import { PACKAGE_REPOSITORY } from './domain/repositories/package-repository.interface';

@Module({
  controllers: [PackageController],
  providers: [
    // Use Cases
    ReceivePackageUseCase,

    // Repositorios: Inyeccion del ADAPTADOR concreto contra la INTERFAZ del dominio
    {
      provide: PACKAGE_REPOSITORY,
      useClass: PrismaPackageRepository,
    },

    // Event Listeners
    PackageEventsListener,
  ],
  exports: [PACKAGE_REPOSITORY],
})
export class WarehouseModule {}
