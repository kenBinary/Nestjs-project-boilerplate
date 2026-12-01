import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetTodoItemsQuerySchema = z.object({
  listId: z.coerce.number().int().positive(),
  pageNumber: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export class GetTodoItemsQueryDto extends createZodDto(
  GetTodoItemsQuerySchema,
) {}
