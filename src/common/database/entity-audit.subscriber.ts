import {
  ChangeSetType,
  EventArgs,
  EventSubscriber,
  FlushEventArgs,
} from '@mikro-orm/core';
import { EntityManager } from '@mikro-orm/postgresql';
import { AuthenticationContext } from '@nestjs/authentication';
import { Injectable, Optional } from '@nestjs/common';
import { BaseEntity } from './base.entity.js';
import { BaseAuditableEntity } from './base-auditable.entity.js';

@Injectable()
export class EntityAuditSubscriber implements EventSubscriber {
  constructor(
    em: EntityManager,
    @Optional() private readonly authContext?: AuthenticationContext,
  ) {
    em.getEventManager().registerSubscriber(this);
  }

  private getCurrentUserId(): string | null {
    const user = this.authContext?.user as { id?: number | string } | null;
    return user?.id != null ? String(user.id) : null;
  }

  beforeCreate(args: EventArgs<unknown>): void {
    if (args.entity instanceof BaseAuditableEntity) {
      const currentUserId = this.getCurrentUserId();
      const now = new Date();
      args.entity.createdAt = now;
      args.entity.createdBy = currentUserId;
      args.entity.lastModified = now;
      args.entity.lastModifiedBy = currentUserId;
    }
  }

  beforeUpdate(args: EventArgs<unknown>): void {
    if (args.entity instanceof BaseAuditableEntity) {
      args.entity.lastModified = new Date();
      args.entity.lastModifiedBy = this.getCurrentUserId();
    }
  }

  onFlush(args: FlushEventArgs): void {
    for (const cs of args.uow.getChangeSets()) {
      if (cs.type !== ChangeSetType.DELETE) {
        continue;
      }

      if (!(cs.entity instanceof BaseEntity)) {
        continue;
      }

      const now = new Date();
      cs.entity.deletedAt = now.toUTCString();

      if (cs.entity instanceof BaseAuditableEntity) {
        cs.entity.lastModified = now;
        cs.entity.lastModifiedBy = this.getCurrentUserId();
      }

      args.uow.computeChangeSet(cs.entity, ChangeSetType.UPDATE);
    }
  }
}
