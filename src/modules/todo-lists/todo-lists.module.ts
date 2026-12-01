import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CreateTodoListHandler } from './commands/CreateTodoList/create-todo-list.command.js';
import { DeleteTodoListHandler } from './commands/DeleteTodoList/delete-todo-list.command.js';
import { PurgeTodoListsHandler } from './commands/PurgeTodoLists/purge-todo-lists.command.js';
import { UpdateTodoListHandler } from './commands/UpdateTodoList/update-todo-list.command.js';
import { TodoList } from './entities/todo-list.entity.js';
import { GetTodosHandler } from './queries/GetTodos/get-todos.query.js';
import { TodoListsController } from './todo-lists.controller.js';
import { TodoListsPolicy } from './todo-lists.policy.js';

const CommandHandlers = [
  CreateTodoListHandler,
  UpdateTodoListHandler,
  DeleteTodoListHandler,
  PurgeTodoListsHandler,
];

const QueryHandlers = [GetTodosHandler];

@Module({
  imports: [CqrsModule, MikroOrmModule.forFeature([TodoList])],
  controllers: [TodoListsController],
  providers: [...CommandHandlers, ...QueryHandlers, TodoListsPolicy],
})
export class TodoListsModule {}
