import { randomUUIDv7 } from 'node:crypto';
import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity.js';
import { Role } from './enums/roles.enum.js';

@Injectable()
export class UsersService {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<User | null> {
    return this.em.findOne(User, { publicId: id });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.em.findOne(User, { email });
  }

  async create(data: { email: string; passwordHash: string }): Promise<User> {
    const user = this.em.create(User, {
      email: data.email,
      publicId: randomUUIDv7(),
      passwordHash: data.passwordHash,
      roles: [Role.User],
    });
    await this.em.flush();
    return user;
  }
}
