import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DomainEvent } from '../../domain/events/domain-event.interface';
import { AggregateRoot } from '../../domain/aggregate-root';

@Injectable()
export class DomainEventBus {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async publish(event: DomainEvent): Promise<void> {
    this.eventEmitter.emit(event.eventName, event);
  }

  async publishAll(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }

  async publishEventsFromAggregate(aggregate: AggregateRoot): Promise<void> {
    const events = aggregate.clearEvents();
    await this.publishAll(events);
  }
}
