import { BaseDomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class UserRegisteredEvent extends BaseDomainEvent {
  constructor(
    public readonly userId: string,
    public readonly username: string,
    public readonly role: string,
  ) {
    super('iam.user.registered', userId);
  }
}
