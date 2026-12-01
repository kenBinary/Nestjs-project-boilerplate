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
  Patch,
  Post,
  Put,
  Query,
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
import { PaginatedList } from '../../common/models/paginated-list.dto.js';
import { Result } from '../../common/result/result.js';
import { toHttpResult } from '../../common/result/to-http-result.js';
import { CreateTodoItemCommand } from './commands/CreateTodoItem/create-todo-item.command.js';
import { DeleteTodoItemCommand } from './commands/DeleteTodoItem/delete-todo-item.command.js';
import { UpdateTodoItemCommand } from './commands/UpdateTodoItem/update-todo-item.command.js';
import { UpdateTodoItemDetailCommand } from './commands/UpdateTodoItemDetail/update-todo-item-detail.command.js';
import { CreateTodoItemDto } from './dto/create-todo-item.dto.js';
import { GetTodoItemsQueryDto } from './dto/get-todo-items-query.dto.js';
import { UpdateTodoItemDto } from './dto/update-todo-item.dto.js';
import { UpdateTodoItemDetailDto } from './dto/update-todo-item-detail.dto.js';
import {
  GetTodoItemsWithPaginationQuery,
  TodoItemDto,
} from './queries/GetTodoItemsWithPagination/get-todo-items-with-pagination.query.js';

@ApiTags('TodoItems')
@ApiBearerAuth()
@Can.Anyone()
@Controller('todo-items')
export class TodoItemsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get Todo Items with Pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paginated list of Todo Items',
    type: PaginatedList<TodoItemDto>,
  })
  async getTodoItemsWithPagination(
    @Query() query: GetTodoItemsQueryDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.queryBus.execute<
      GetTodoItemsWithPaginationQuery,
      Result<PaginatedList<TodoItemDto>>
    >(
      new GetTodoItemsWithPaginationQuery(
        query.listId,
        query.pageNumber,
        query.pageSize,
      ),
    );

    return toHttpResult(result, res);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new Todo Item' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Todo Item created successfully',
    type: Number,
  })
  async createTodoItem(
    @Body() dto: CreateTodoItemDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute<
      CreateTodoItemCommand,
      Result<number>
    >(new CreateTodoItemCommand(dto.listId, dto.title));

    return toHttpResult(result, res);
  }

  @Put(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Update a Todo Item' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Todo Item updated successfully',
  })
  async updateTodoItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTodoItemDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute<UpdateTodoItemCommand, Result>(
      new UpdateTodoItemCommand(id, dto.title, dto.done),
    );

    return toHttpResult(result, res);
  }

  @Patch('detail/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Update Todo Item Details' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Todo Item Details updated successfully',
  })
  async updateTodoItemDetail(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTodoItemDetailDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute<
      UpdateTodoItemDetailCommand,
      Result
    >(new UpdateTodoItemDetailCommand(id, dto.listId, dto.priority, dto.note));

    return toHttpResult(result, res);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a Todo Item' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Todo Item deleted successfully',
  })
  async deleteTodoItem(
    @Param('id', ParseIntPipe) id: number,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute<DeleteTodoItemCommand, Result>(
      new DeleteTodoItemCommand(id),
    );

    return toHttpResult(result, res);
  }
}
