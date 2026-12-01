import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoItem } from '../../entities/todo-item.entity.js';

export class UpdateTodoItemCommand implements ICommand {
  constructor(
    public readonly id: number,
    public readonly title?: string,
    public readonly done?: boolean,
  ) {}
}

@CommandHandler(UpdateTodoItemCommand)
export class UpdateTodoItemHandler
  implements ICommandHandler<UpdateTodoItemCommand, Result>
{
  constructor(private readonly em: EntityManager) {}

  async execute(command: UpdateTodoItemCommand): Promise<Result> {
    const item = await this.em.findOne(TodoItem, { id: command.id });
    if (!item) {
      return Result.notFound(`TodoItem with id ${command.id} not found`);
    }

    if (command.title !== undefined) {
      item.title = command.title;
    }
    if (command.done !== undefined) {
      item.markDone(command.done);
    }

    await this.em.flush();
    return Result.noContent();
  }
}
