import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateTodoItemSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must not exceed 200 characters')
    .optional(),
  done: z.boolean().optional(),
});

export class UpdateTodoItemDto extends createZodDto(UpdateTodoItemSchema) {}
