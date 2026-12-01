import { BaseEvent } from '../../../common/events/base.event.js';
import type { TodoItem } from '../entities/todo-item.entity.js';

export class TodoItemCompletedEvent extends BaseEvent {
  constructor(public readonly item: TodoItem) {
    super();
  }
}
