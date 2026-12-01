import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoList } from '../../entities/todo-list.entity.js';

export class UpdateTodoListCommand implements ICommand {
  constructor(
    public readonly id: number,
    public readonly title: string,
  ) {}
}

@CommandHandler(UpdateTodoListCommand)
export class UpdateTodoListHandler
  implements ICommandHandler<UpdateTodoListCommand, Result>
{
  constructor(private readonly em: EntityManager) {}

  async execute(command: UpdateTodoListCommand): Promise<Result> {
    const list = await this.em.findOne(TodoList, { id: command.id });
    if (!list) {
      return Result.notFound(`TodoList with id ${command.id} not found`);
    }
    list.title = command.title;
    await this.em.flush();
    return Result.noContent();
  }
}
