import { defineEntity, OptionalProps, p } from '@mikro-orm/core';
import { BaseEvent } from '../events/base.event.js';

export const BaseEntitySchema = defineEntity({
  name: 'BaseEntity',
  abstract: true,
  properties: {
    id: p.integer().primary(),
    deletedAt: p.date().nullable().default(null),
  },
  filters: {
    softDelete: {
      name: 'softDelete',
      cond: { deletedAt: null },
      default: true,
    },
  },
});

export abstract class BaseEntity extends BaseEntitySchema.class {
  [OptionalProps]?: string;

  private _domainEvents?: BaseEvent[];

  get domainEvents(): readonly BaseEvent[] {
    return this._domainEvents ?? [];
  }

  addDomainEvent(event: BaseEvent): void {
    if (!this._domainEvents) {
      this._domainEvents = [];
    }
    this._domainEvents.push(event);
  }

  removeDomainEvent(event: BaseEvent): void {
    if (!this._domainEvents) {
      return;
    }
    this._domainEvents = this._domainEvents.filter((e) => e !== event);
  }

  clearDomainEvents(): void {
    this._domainEvents = [];
  }
}

BaseEntitySchema.setClass(BaseEntity);
