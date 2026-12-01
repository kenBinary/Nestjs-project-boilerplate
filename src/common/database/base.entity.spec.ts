import { describe, expect, it } from 'vitest';
import { BaseEvent } from '../events/base.event.js';
import { BaseEntity } from './base.entity.js';

class TestEvent extends BaseEvent {}

class TestEntity extends BaseEntity {}

describe('BaseEntity', () => {
  it('handles domain events on a newly constructed entity', () => {
    const entity = new TestEntity();
    const event = new TestEvent();

    expect(entity.domainEvents).toEqual([]);

    entity.addDomainEvent(event);
    expect(entity.domainEvents).toEqual([event]);

    entity.removeDomainEvent(event);
    expect(entity.domainEvents).toEqual([]);

    entity.addDomainEvent(event);
    entity.clearDomainEvents();
    expect(entity.domainEvents).toEqual([]);
  });

  it('handles domain events on a hydrated entity where field initializers did not run', () => {
    const entity = Object.create(TestEntity.prototype) as TestEntity;
    const event = new TestEvent();

    expect(entity.domainEvents).toEqual([]);
    expect(entity.domainEvents.length).toBe(0);

    entity.removeDomainEvent(event);
    entity.clearDomainEvents();

    entity.addDomainEvent(event);
    expect(entity.domainEvents).toEqual([event]);

    entity.clearDomainEvents();
    expect(entity.domainEvents).toEqual([]);
  });
});
