import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoList } from '../../entities/todo-list.entity.js';

export class DeleteTodoListCommand implements ICommand {
  constructor(public readonly id: number) {}
}

@CommandHandler(DeleteTodoListCommand)
export class DeleteTodoListHandler
  implements ICommandHandler<DeleteTodoListCommand, Result>
{
  constructor(private readonly em: EntityManager) {}

  async execute(command: DeleteTodoListCommand): Promise<Result> {
    const list = await this.em.findOne(TodoList, { id: command.id });
    if (!list) {
      return Result.notFound(`TodoList with id ${command.id} not found`);
    }
    await this.em.remove(list).flush();
    return Result.noContent();
  }
}
