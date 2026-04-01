import { AggregateRoot } from '../../../../shared/domain/aggregate-root';
import { Money } from '../value-objects/money.vo';
import {
  PricingBreakdown,
  PricingCalculator,
  PricingInput,
  Zone,
  CargoTypePricing,
} from '../services/pricing-calculator.domain-service';
import { QuotationCreatedEvent } from '../events/quotation-created.event';

export enum QuotationStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  ACCEPTED = 'ACCEPTED',
  EXPIRED = 'EXPIRED',
}

export interface CreateQuotationProps {
  packageId: string;
  customerId: string;
  realWeightLbs: number;
  volumetricWeightLbs: number;
  zone: Zone;
  cargoType: CargoTypePricing;
  fuelSurchargePercent?: number;
}

export class Quotation extends AggregateRoot {
  packageId: string;
  customerId: string;
  status: QuotationStatus;
  pricing: PricingBreakdown;
  expiresAt: Date;

  private constructor(props: CreateQuotationProps, id?: string) {
    super(id);

    this.packageId = props.packageId;
    this.customerId = props.customerId;
    this.status = QuotationStatus.DRAFT;

    // Delegar el calculo al Domain Service (logica pura)
    this.pricing = PricingCalculator.calculate({
      realWeightLbs: props.realWeightLbs,
      volumetricWeightLbs: props.volumetricWeightLbs,
      zone: props.zone,
      cargoType: props.cargoType,
      fuelSurchargePercent: props.fuelSurchargePercent,
    });

    // Cotizaciones expiran en 7 dias
    this.expiresAt = new Date();
    this.expiresAt.setDate(this.expiresAt.getDate() + 7);
  }

  static create(props: CreateQuotationProps): Quotation {
    const quotation = new Quotation(props);

    quotation.addDomainEvent(
      new QuotationCreatedEvent(
        quotation.id,
        quotation.customerId,
        quotation.packageId,
        quotation.pricing.total.getAmount(),
      ),
    );

    return quotation;
  }

  accept(): void {
    if (this.isExpired()) {
      throw new Error('Cannot accept an expired quotation');
    }
    this.status = QuotationStatus.ACCEPTED;
    this.updatedAt = new Date();
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  getTotal(): Money {
    return this.pricing.total;
  }
}
