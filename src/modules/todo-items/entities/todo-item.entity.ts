import { defineEntity, type EventArgs, p } from '@mikro-orm/core';
import { BaseAuditableEntity } from '../../../common/database/base-auditable.entity.js';
import { TodoList } from '../../todo-lists/entities/todo-list.entity.js';
import { PriorityLevel } from '../enums/priority-level.enum.js';
import { TodoItemCompletedEvent } from '../events/todo-item-completed.event.js';

export const TodoItemSchema = defineEntity({
  name: 'TodoItem',
  tableName: 'todo_items',
  extends: BaseAuditableEntity,
  properties: {
    list: () => p.manyToOne(TodoList),
    title: p.string().length(200),
    note: p.text().nullable(),
    priority: p.enum(() => PriorityLevel).default(PriorityLevel.None),
    reminder: p.datetime().columnType('timestamptz').nullable(),
    done: p.boolean().default(false),
  },
});

export class TodoItem extends TodoItemSchema.class {
  markDone(value: boolean): void {
    if (value && !this.done) {
      this.addDomainEvent(new TodoItemCompletedEvent(this));
    }
    this.done = value;
  }
}

TodoItemSchema.setClass(TodoItem);

TodoItemSchema.addHook('beforeUpdate', (args: EventArgs<TodoItem>) => {
  const transitionedToDone =
    args.changeSet?.payload.done === true &&
    args.changeSet.originalEntity?.done === false;

  if (
    transitionedToDone &&
    !args.entity.domainEvents.some((e) => e instanceof TodoItemCompletedEvent)
  ) {
    args.entity.addDomainEvent(new TodoItemCompletedEvent(args.entity));
  }
});
