import { EntityManager } from '@mikro-orm/postgresql';
import { IQuery, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedList } from '../../../../common/models/paginated-list.dto.js';
import { Result } from '../../../../common/result/result.js';
import { TodoItem } from '../../entities/todo-item.entity.js';
import { PriorityLevel } from '../../enums/priority-level.enum.js';

export class TodoItemDto {
  id!: number;
  listId!: number;
  title!: string;
  done!: boolean;
  priority!: PriorityLevel;
  note!: string | null;
}

export class GetTodoItemsWithPaginationQuery implements IQuery {
  constructor(
    public readonly listId: number,
    public readonly pageNumber: number = 1,
    public readonly pageSize: number = 10,
  ) {}
}

@QueryHandler(GetTodoItemsWithPaginationQuery)
export class GetTodoItemsWithPaginationHandler
  implements
    IQueryHandler<
      GetTodoItemsWithPaginationQuery,
      Result<PaginatedList<TodoItemDto>>
    >
{
  constructor(private readonly em: EntityManager) {}

  async execute(
    query: GetTodoItemsWithPaginationQuery,
  ): Promise<Result<PaginatedList<TodoItemDto>>> {
    const offset = (query.pageNumber - 1) * query.pageSize;
    const [items, count] = await this.em.findAndCount(
      TodoItem,
      { list: { id: query.listId } },
      {
        fields: ['id', 'list', 'title', 'done', 'priority', 'note'],
        orderBy: { title: 'ASC' },
        limit: query.pageSize,
        offset,
      },
    );

    const dtos: TodoItemDto[] = items.map((item) => ({
      id: item.id,
      listId: item.list.id,
      title: item.title,
      done: item.done,
      priority: item.priority,
      note: item.note ?? null,
    }));

    return Result.success(
      PaginatedList.create(dtos, count, query.pageNumber, query.pageSize),
    );
  }
}
