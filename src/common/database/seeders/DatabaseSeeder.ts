import { randomUUIDv7 } from 'node:crypto';
import type { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { PasswordHasher } from '@nestjs/authentication';
import { TodoItem } from '../../../modules/todo-items/entities/todo-item.entity.js';
import { PriorityLevel } from '../../../modules/todo-items/enums/priority-level.enum.js';
import { TodoList } from '../../../modules/todo-lists/entities/todo-list.entity.js';
import { User } from '../../../modules/users/entities/user.entity.js';
import { Role } from '../../../modules/users/enums/roles.enum.js';
import { Colour } from '../../constants/colour.js';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const passwordHasher = new PasswordHasher();
    const adminEmail = 'administrator@localhost';

    await em.upsert(
      User,
      {
        email: adminEmail,
        publicId: randomUUIDv7(),
        passwordHash: await passwordHasher.hash('Administrator1!'),
        roles: [Role.Administrator, Role.User],
      },
      {
        onConflictFields: ['email'],
        onConflictExcludeFields: ['publicId'],
      },
    );

    let list = await em.findOne(TodoList, { title: 'Todo List' });

    if (!list) {
      list = em.create(TodoList, {
        title: 'Todo List',
        colour: Colour.Blue,
      });

      em.create(TodoItem, { list, title: 'Apples', done: false });
      em.create(TodoItem, { list, title: 'Milk', done: false });
      em.create(TodoItem, {
        list,
        title: 'Bread',
        done: true,
        priority: PriorityLevel.High,
      });
    }
  }
}
