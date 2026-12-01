import { EntityManager } from '@mikro-orm/postgresql';
import { CommandHandler, ICommand, ICommandHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { TodoList } from '../../../todo-lists/entities/todo-list.entity.js';
import { TodoItem } from '../../entities/todo-item.entity.js';
import { PriorityLevel } from '../../enums/priority-level.enum.js';

export class UpdateTodoItemDetailCommand implements ICommand {
  constructor(
    public readonly id: number,
    public readonly listId?: number,
    public readonly priority?: PriorityLevel,
    public readonly note?: string | null,
  ) {}
}

@CommandHandler(UpdateTodoItemDetailCommand)
export class UpdateTodoItemDetailHandler
  implements ICommandHandler<UpdateTodoItemDetailCommand, Result>
{
  constructor(private readonly em: EntityManager) {}

  async execute(command: UpdateTodoItemDetailCommand): Promise<Result> {
    const item = await this.em.findOne(TodoItem, { id: command.id });
    if (!item) {
      return Result.notFound(`TodoItem with id ${command.id} not found`);
    }

    if (command.listId !== undefined) {
      const list = await this.em.findOne(TodoList, { id: command.listId });
      if (!list) {
        return Result.notFound(`TodoList with id ${command.listId} not found`);
      }
      item.list = list;
    }

    const updates: Partial<Pick<TodoItem, 'priority' | 'note'>> = {};
    if (command.priority !== undefined) {
      updates.priority = command.priority;
    }
    if (command.note !== undefined) {
      updates.note = command.note;
    }
    this.em.assign(item, updates);

    await this.em.flush();
    return Result.noContent();
  }
}
