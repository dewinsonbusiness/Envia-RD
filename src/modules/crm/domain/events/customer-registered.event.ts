import { BaseDomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class CustomerRegisteredEvent extends BaseDomainEvent {
  constructor(
    public readonly customerId: string,
    public readonly type: string,
    public readonly phone: string,
  ) {
    super('crm.customer.registered', customerId);
  }
}
