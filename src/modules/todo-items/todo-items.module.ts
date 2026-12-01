import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TodoList } from '../todo-lists/entities/todo-list.entity.js';
import { CreateTodoItemHandler } from './commands/CreateTodoItem/create-todo-item.command.js';
import { DeleteTodoItemHandler } from './commands/DeleteTodoItem/delete-todo-item.command.js';
import { UpdateTodoItemHandler } from './commands/UpdateTodoItem/update-todo-item.command.js';
import { UpdateTodoItemDetailHandler } from './commands/UpdateTodoItemDetail/update-todo-item-detail.command.js';
import { TodoItem } from './entities/todo-item.entity.js';
import { TodoItemCompletedHandler } from './event-handlers/todo-item-completed.handler.js';
import { GetTodoItemsWithPaginationHandler } from './queries/GetTodoItemsWithPagination/get-todo-items-with-pagination.query.js';
import { TodoItemsController } from './todo-items.controller.js';

const CommandHandlers = [
  CreateTodoItemHandler,
  UpdateTodoItemHandler,
  UpdateTodoItemDetailHandler,
  DeleteTodoItemHandler,
];

const QueryHandlers = [GetTodoItemsWithPaginationHandler];
const EventHandlers = [TodoItemCompletedHandler];

@Module({
  imports: [CqrsModule, MikroOrmModule.forFeature([TodoItem, TodoList])],
  controllers: [TodoItemsController],
  providers: [...CommandHandlers, ...QueryHandlers, ...EventHandlers],
})
export class TodoItemsModule {}
