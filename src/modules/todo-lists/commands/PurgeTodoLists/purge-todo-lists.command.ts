import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoItem } from '../../../todo-items/entities/todo-item.entity.js';
import { TodoList } from '../../entities/todo-list.entity.js';

export class PurgeTodoListsCommand implements ICommand {}

@CommandHandler(PurgeTodoListsCommand)
export class PurgeTodoListsHandler
  implements ICommandHandler<PurgeTodoListsCommand, Result>
{
  constructor(private readonly em: EntityManager) {}

  async execute(): Promise<Result> {
    await this.em.transactional(async (txEm) => {
      await txEm.nativeDelete(TodoItem, {});
      await txEm.nativeDelete(TodoList, {});
    });
    return Result.noContent();
  }
}
