import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../../../shared/domain/interfaces/use-case.interface';
import { DomainEventBus } from '../../../../shared/infrastructure/event-bus/event-emitter.bus';
import type { IPackageRepository } from '../../domain/repositories/package-repository.interface';
import { PACKAGE_REPOSITORY } from '../../domain/repositories/package-repository.interface';
import { Package } from '../../domain/entities/package.entity';
import { ReceivePackageDto, PackageResponseDto } from '../dtos/receive-package.dto';

@Injectable()
export class ReceivePackageUseCase
  implements IUseCase<ReceivePackageDto, PackageResponseDto>
{
  constructor(
    @Inject(PACKAGE_REPOSITORY)
    private readonly packageRepository: IPackageRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async execute(input: ReceivePackageDto): Promise<PackageResponseDto> {
    // 1. Verificar que no exista un paquete con el mismo tracking
    const existing = await this.packageRepository.findByTrackingNumber(
      input.trackingNumber,
    );
    if (existing) {
      throw new Error(
        `Package with tracking number ${input.trackingNumber} already exists`,
      );
    }

    // 2. Crear la entidad de dominio (aqui vive la logica de negocio)
    const pkg = Package.create({
      customerId: input.customerId,
      trackingNumber: input.trackingNumber,
      courierOrigin: input.courierOrigin,
      description: input.description,
      declaredContent: input.declaredContent,
      weightLbs: input.weightLbs,
      lengthCm: input.lengthCm,
      widthCm: input.widthCm,
      heightCm: input.heightCm,
      cargoType: input.cargoType,
      photoUrls: input.photoUrls,
    });

    // 3. Persistir
    const saved = await this.packageRepository.save(pkg);

    // 4. Publicar eventos de dominio (PackageReceivedEvent)
    //    Esto notifica a Finance (cotizacion), Shipping (tracking), CRM (notificacion)
    await this.eventBus.publishEventsFromAggregate(saved);

    // 5. Mapear a DTO de respuesta
    return this.toResponse(saved);
  }

  private toResponse(pkg: Package): PackageResponseDto {
    return {
      id: pkg.id,
      customerId: pkg.customerId,
      trackingNumber: pkg.trackingNumber.getValue(),
      courierOrigin: pkg.courierOrigin,
      description: pkg.description,
      declaredContent: pkg.declaredContent,
      weightLbs: pkg.weight.getValue(),
      dimensions: pkg.dimensions.toString(),
      chargeableWeightLbs: pkg.getChargeableWeightLbs(),
      cargoType: pkg.cargoType,
      status: pkg.status,
      warehouseLocationId: pkg.warehouseLocationId,
      createdAt: pkg.createdAt,
    };
  }
}
