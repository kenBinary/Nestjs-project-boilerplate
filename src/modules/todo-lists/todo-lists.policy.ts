import { Policy } from '@nestjs/authorization';
import type { User } from '../users/entities/user.entity.js';
import { Role } from '../users/enums/roles.enum.js';

@Policy()
export class TodoListsPolicy {
  purge(user: User | null): boolean {
    return Boolean(user?.roles.includes(Role.Administrator));
  }
}
