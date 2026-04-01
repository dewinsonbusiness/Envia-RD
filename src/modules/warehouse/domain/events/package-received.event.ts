import { BaseDomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class PackageReceivedEvent extends BaseDomainEvent {
  constructor(
    public readonly packageId: string,
    public readonly customerId: string,
    public readonly trackingNumber: string,
    public readonly weightLbs: number,
  ) {
    super('warehouse.package.received', packageId);
  }
}
