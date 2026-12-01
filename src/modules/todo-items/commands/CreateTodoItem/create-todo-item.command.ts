import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoList } from '../../../todo-lists/entities/todo-list.entity.js';
import { TodoItem } from '../../entities/todo-item.entity.js';
import { TodoItemCreatedEvent } from '../../events/todo-item-created.event.js';

export class CreateTodoItemCommand implements ICommand {
  constructor(
    public readonly listId: number,
    public readonly title: string,
  ) {}
}

@CommandHandler(CreateTodoItemCommand)
export class CreateTodoItemHandler
  implements ICommandHandler<CreateTodoItemCommand, Result<number>>
{
  constructor(private readonly em: EntityManager) {}

  async execute(command: CreateTodoItemCommand): Promise<Result<number>> {
    const list = await this.em.findOne(TodoList, { id: command.listId });
    if (!list) {
      return Result.notFound(`TodoList with id ${command.listId} not found`);
    }

    const item = this.em.create(TodoItem, {
      list,
      title: command.title,
      done: false,
    });

    item.addDomainEvent(new TodoItemCreatedEvent(item));
    await this.em.flush();

    return Result.created(item.id);
  }
}
