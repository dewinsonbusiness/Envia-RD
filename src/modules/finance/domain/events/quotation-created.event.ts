import { BaseDomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class QuotationCreatedEvent extends BaseDomainEvent {
  constructor(
    public readonly quotationId: string,
    public readonly customerId: string,
    public readonly packageId: string,
    public readonly totalAmount: number,
  ) {
    super('finance.quotation.created', quotationId);
  }
}
