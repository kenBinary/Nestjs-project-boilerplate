import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoItem } from '../../entities/todo-item.entity.js';
import { TodoItemDeletedEvent } from '../../events/todo-item-deleted.event.js';

export class DeleteTodoItemCommand implements ICommand {
  constructor(public readonly id: number) {}
}

@CommandHandler(DeleteTodoItemCommand)
export class DeleteTodoItemHandler
  implements ICommandHandler<DeleteTodoItemCommand, Result>
{
  constructor(private readonly em: EntityManager) {}

  async execute(command: DeleteTodoItemCommand): Promise<Result> {
    const item = await this.em.findOne(TodoItem, { id: command.id });
    if (!item) {
      return Result.notFound(`TodoItem with id ${command.id} not found`);
    }

    item.addDomainEvent(new TodoItemDeletedEvent(item));
    await this.em.remove(item).flush();
    return Result.noContent();
  }
}
