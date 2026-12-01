import { defineEntity, p } from '@mikro-orm/core';
import { BaseEntity } from '../../../common/database/base.entity.js';
import { Role } from '../enums/roles.enum.js';

export const UserSchema = defineEntity({
  name: 'User',
  tableName: 'users',
  extends: BaseEntity,
  properties: {
    publicId: p.uuid().unique(),
    email: p.string().unique(),
    firstName: p.string().nullable(),
    lastName: p.string().nullable(),
    passwordHash: p.string().hidden(),
    roles: p
      .enum(() => Role)
      .array()
      .default([Role.User]),
  },
});

export class User extends UserSchema.class {}

UserSchema.setClass(User);
