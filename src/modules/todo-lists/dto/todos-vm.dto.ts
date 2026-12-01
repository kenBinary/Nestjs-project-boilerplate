import { Colour } from '../../../common/constants/colour.js';
import { LookupDto } from '../../../common/models/lookup.dto.js';

export class TodoItemBriefDto {
  id!: number;
  listId!: number;
  title!: string;
  done!: boolean;
}

export class TodoListDto {
  id!: number;
  title!: string;
  colour!: Colour;
  items!: TodoItemBriefDto[];
}

export class TodosVm {
  priorityLevels!: LookupDto[];
  lists!: TodoListDto[];
}
