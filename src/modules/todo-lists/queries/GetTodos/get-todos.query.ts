import { EntityManager } from '@mikro-orm/postgresql';
import { IQuery, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Result } from '../../../../common/result/result.js';
import { PriorityLevelLookup } from '../../../todo-items/enums/priority-level.enum.js';
import { TodosVm } from '../../dto/todos-vm.dto.js';
import { TodoList } from '../../entities/todo-list.entity.js';

export class GetTodosQuery implements IQuery {}

@QueryHandler(GetTodosQuery)
export class GetTodosHandler
  implements IQueryHandler<GetTodosQuery, Result<TodosVm>>
{
  constructor(private readonly em: EntityManager) {}

  async execute(): Promise<Result<TodosVm>> {
    const lists = await this.em.find(
      TodoList,
      {},
      {
        populate: ['items'],
        fields: [
          'id',
          'title',
          'colour',
          'items.id',
          'items.title',
          'items.done',
        ],
        orderBy: { title: 'ASC' },
      },
    );

    return Result.success({
      priorityLevels: PriorityLevelLookup,
      lists: lists.map((list) => ({
        id: list.id,
        title: list.title,
        colour: list.colour,
        items: list.items.getItems().map((item) => ({
          id: item.id,
          listId: list.id,
          title: item.title,
          done: item.done,
        })),
      })),
    });
  }
}
