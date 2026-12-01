import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Role } from '../../users/enums/roles.enum.js';

export const RegisterSchema = z.object({
  email: z.email('Invalid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 10 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{10,}$/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    ),
  roles: z.array(z.enum(Role)).optional(),
});

export class RegisterDto extends createZodDto(RegisterSchema) {}
