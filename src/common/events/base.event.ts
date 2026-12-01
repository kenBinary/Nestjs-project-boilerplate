import { IEvent } from '@nestjs/cqrs';

export abstract class BaseEvent implements IEvent {
  public readonly occurredOn: Date = new Date();
}
