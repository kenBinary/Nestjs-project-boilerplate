import { EventSubscriber, FlushEventArgs } from '@mikro-orm/core';
import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable, Logger } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { BaseEvent } from '../events/base.event.js';
import { BaseEntity } from './base.entity.js';

@Injectable()
export class DomainEventAndAuditSubscriber implements EventSubscriber {
  private readonly logger = new Logger(DomainEventAndAuditSubscriber.name);

  constructor(
    em: EntityManager,
    private readonly eventBus: EventBus,
  ) {
    em.getEventManager().registerSubscriber(this);
  }

  async afterFlush(args: FlushEventArgs): Promise<void> {
    const eventsToPublish: BaseEvent[] = [];

    for (const changeSet of args.uow.getChangeSets()) {
      if (
        changeSet.entity instanceof BaseEntity &&
        changeSet.entity.domainEvents.length > 0
      ) {
        eventsToPublish.push(...changeSet.entity.domainEvents);
        changeSet.entity.clearDomainEvents();
      }
    }

    const results = await Promise.allSettled(
      eventsToPublish.map((event) => this.eventBus.publish(event)),
    );

    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        const eventName =
          eventsToPublish[index]?.constructor?.name ?? 'UnknownEvent';
        const reason = result.reason;
        if (reason instanceof Error) {
          this.logger.error(
            `Failed to publish domain event ${eventName}: ${reason.message}`,
            reason.stack,
          );
        } else {
          this.logger.error(
            `Failed to publish domain event ${eventName}: ${String(reason)}`,
          );
        }
      }
    });
  }
}
