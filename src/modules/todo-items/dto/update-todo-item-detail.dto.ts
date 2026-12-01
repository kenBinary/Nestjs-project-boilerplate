import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { PriorityLevel } from '../enums/priority-level.enum.js';

export const UpdateTodoItemDetailSchema = z.object({
  listId: z.coerce.number().int().positive().optional(),
  priority: z.enum(PriorityLevel).optional(),
  note: z.string().nullable().optional(),
});

export class UpdateTodoItemDetailDto extends createZodDto(
  UpdateTodoItemDetailSchema,
) {}
