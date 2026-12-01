import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateTodoListSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title cannot exceed 200 characters'),
});

export class UpdateTodoListDto extends createZodDto(UpdateTodoListSchema) {}
