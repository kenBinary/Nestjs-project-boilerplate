import { Can } from '@nestjs/authorization';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Res,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { Result } from '../../common/result/result.js';
import { toHttpResult } from '../../common/result/to-http-result.js';
import { CreateTodoListCommand } from './commands/CreateTodoList/create-todo-list.command.js';
import { DeleteTodoListCommand } from './commands/DeleteTodoList/delete-todo-list.command.js';
import { PurgeTodoListsCommand } from './commands/PurgeTodoLists/purge-todo-lists.command.js';
import { UpdateTodoListCommand } from './commands/UpdateTodoList/update-todo-list.command.js';
import { CreateTodoListDto } from './dto/create-todo-list.dto.js';
import { TodosVm } from './dto/todos-vm.dto.js';
import { UpdateTodoListDto } from './dto/update-todo-list.dto.js';
import { GetTodosQuery } from './queries/GetTodos/get-todos.query.js';
import { TodoListsPolicy } from './todo-lists.policy.js';

@ApiTags('TodoLists')
@ApiBearerAuth()
@Can.Anyone()
@Controller('todo-lists')
export class TodoListsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all Todo Lists with items' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All Todo Lists with items',
    type: TodosVm,
  })
  async getTodoLists(@Res({ passthrough: true }) res: Response) {
    const result = await this.queryBus.execute<GetTodosQuery, Result<TodosVm>>(
      new GetTodosQuery(),
    );

    return toHttpResult(result, res);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new Todo List' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Todo List created successfully',
    type: Number,
  })
  async createTodoList(
    @Body() dto: CreateTodoListDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute<
      CreateTodoListCommand,
      Result<number>
    >(new CreateTodoListCommand(dto.title));

    return toHttpResult(result, res);
  }

  @Put(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Update a Todo List' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Todo List updated successfully',
  })
  async updateTodoList(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTodoListDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute<UpdateTodoListCommand, Result>(
      new UpdateTodoListCommand(id, dto.title),
    );

    return toHttpResult(result, res);
  }

  @Delete('purge')
  @Can(TodoListsPolicy, 'purge')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Purge all Todo Lists (Administrator only)' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'All Todo Lists purged successfully',
  })
  async purge(@Res({ passthrough: true }) res: Response) {
    const result = await this.commandBus.execute<PurgeTodoListsCommand, Result>(
      new PurgeTodoListsCommand(),
    );

    return toHttpResult(result, res);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a Todo List' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Todo List deleted successfully',
  })
  async deleteTodoList(
    @Param('id', ParseIntPipe) id: number,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute<DeleteTodoListCommand, Result>(
      new DeleteTodoListCommand(id),
    );

    return toHttpResult(result, res);
  }
}
