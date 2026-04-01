import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../../../shared/domain/interfaces/use-case.interface';
import { DomainEventBus } from '../../../../shared/infrastructure/event-bus/event-emitter.bus';
import type { IQuotationRepository } from '../../domain/repositories/quotation-repository.interface';
import { QUOTATION_REPOSITORY } from '../../domain/repositories/quotation-repository.interface';
import { Quotation } from '../../domain/entities/quotation.entity';
import {
  CalculateQuotationDto,
  QuotationResponseDto,
} from '../dtos/calculate-quotation.dto';

@Injectable()
export class CalculateQuotationUseCase
  implements IUseCase<CalculateQuotationDto, QuotationResponseDto>
{
  constructor(
    @Inject(QUOTATION_REPOSITORY)
    private readonly quotationRepository: IQuotationRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async execute(input: CalculateQuotationDto): Promise<QuotationResponseDto> {
    // 1. Verificar si ya existe una cotizacion para este paquete
    const existing = await this.quotationRepository.findByPackageId(
      input.packageId,
    );
    if (existing && !existing.isExpired()) {
      return this.toResponse(existing);
    }

    // 2. Crear cotizacion (el calculo vive en el Domain Service PricingCalculator)
    const quotation = Quotation.create({
      packageId: input.packageId,
      customerId: input.customerId,
      realWeightLbs: input.realWeightLbs,
      volumetricWeightLbs: input.volumetricWeightLbs,
      zone: input.zone,
      cargoType: input.cargoType,
      fuelSurchargePercent: input.fuelSurchargePercent,
    });

    // 3. Persistir
    const saved = await this.quotationRepository.save(quotation);

    // 4. Publicar evento (QuotationCreatedEvent)
    await this.eventBus.publishEventsFromAggregate(saved);

    // 5. Retornar respuesta
    return this.toResponse(saved);
  }

  private toResponse(quotation: Quotation): QuotationResponseDto {
    const p = quotation.pricing;
    return {
      id: quotation.id,
      packageId: quotation.packageId,
      customerId: quotation.customerId,
      chargeableWeightLbs: p.chargeableWeightLbs,
      ratePerLb: p.ratePerLb.toString(),
      baseFreight: p.baseFreight.toString(),
      cargoSurcharge: p.cargoSurcharge.toString(),
      fuelSurcharge: p.fuelSurcharge.toString(),
      subtotal: p.subtotal.toString(),
      itbis: p.itbis.toString(),
      total: p.total.toString(),
      status: quotation.status,
      expiresAt: quotation.expiresAt,
      createdAt: quotation.createdAt,
    };
  }
}
