import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoList } from '../../entities/todo-list.entity.js';

export class CreateTodoListCommand implements ICommand {
  constructor(public readonly title: string) {}
}

@CommandHandler(CreateTodoListCommand)
export class CreateTodoListHandler
  implements ICommandHandler<CreateTodoListCommand, Result<number>>
{
  constructor(private readonly em: EntityManager) {}

  async execute(command: CreateTodoListCommand): Promise<Result<number>> {
    const list = this.em.create(TodoList, {
      title: command.title,
    });
    await this.em.flush();
    return Result.created(list.id);
  }
}
