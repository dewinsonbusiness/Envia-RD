import { BaseDomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class PackageConsolidatedEvent extends BaseDomainEvent {
  constructor(
    public readonly consolidationId: string,
    public readonly customerId: string,
    public readonly packageIds: string[],
    public readonly totalWeightLbs: number,
  ) {
    super('warehouse.package.consolidated', consolidationId);
  }
}
