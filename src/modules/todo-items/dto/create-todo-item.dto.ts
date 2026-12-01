import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateTodoItemSchema = z.object({
  listId: z.coerce.number().int().positive(),
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must not exceed 200 characters'),
});

export class CreateTodoItemDto extends createZodDto(CreateTodoItemSchema) {}
