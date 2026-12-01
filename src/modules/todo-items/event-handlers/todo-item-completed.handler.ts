import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TodoItemCompletedEvent } from '../events/todo-item-completed.event.js';

@EventsHandler(TodoItemCompletedEvent)
export class TodoItemCompletedHandler
  implements IEventHandler<TodoItemCompletedEvent>
{
  private readonly logger = new Logger(TodoItemCompletedHandler.name);

  handle(event: TodoItemCompletedEvent): void {
    this.logger.log(
      `Domain Event Dispatched: TodoItem ${event.item.id} has been marked as Completed!`,
    );
  }
}
