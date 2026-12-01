import { Cascade, defineEntity, p } from '@mikro-orm/core';
import { Colour } from '../../../common/constants/colour.js';
import { BaseAuditableEntity } from '../../../common/database/base-auditable.entity.js';
import { TodoItem } from '../../todo-items/entities/todo-item.entity.js';

export const TodoListSchema = defineEntity({
  name: 'TodoList',
  tableName: 'todo_lists',
  extends: BaseAuditableEntity,
  properties: {
    title: p.string().length(200),
    colour: p
      .string()
      .$type<Colour>()
      .defaultRaw("'#FFFFFF'")
      .onCreate(() => Colour.White),
    items: () =>
      p
        .oneToMany(TodoItem)
        .mappedBy('list')
        .cascade(Cascade.PERSIST, Cascade.REMOVE),
  },
});

export class TodoList extends TodoListSchema.class {}

TodoListSchema.setClass(TodoList);
