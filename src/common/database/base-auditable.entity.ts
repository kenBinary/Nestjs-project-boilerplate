import { defineEntity, OptionalProps, p } from '@mikro-orm/core';
import { BaseEntity } from './base.entity.js';

export const BaseAuditableEntitySchema = defineEntity({
  name: 'BaseAuditableEntity',
  abstract: true,
  extends: BaseEntity,
  properties: {
    createdAt: p
      .datetime()
      .columnType('timestamptz')
      .defaultRaw('CURRENT_TIMESTAMP')
      .onCreate(() => new Date()),
    createdBy: p.string().nullable(),
    lastModified: p
      .datetime()
      .columnType('timestamptz')
      .defaultRaw('CURRENT_TIMESTAMP')
      .onCreate(() => new Date())
      .onUpdate(() => new Date()),
    lastModifiedBy: p.string().nullable(),
  },
});

export abstract class BaseAuditableEntity extends BaseAuditableEntitySchema.class {
  [OptionalProps]?:
    | 'domainEvents'
    | 'createdAt'
    | 'lastModified'
    | 'createdBy'
    | 'lastModifiedBy';
}

BaseAuditableEntitySchema.setClass(BaseAuditableEntity);
