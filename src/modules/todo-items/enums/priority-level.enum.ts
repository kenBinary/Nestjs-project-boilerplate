import { LookupDto } from '../../../common/models/lookup.dto.js';

export enum PriorityLevel {
  None = 0,
  Low = 1,
  Medium = 2,
  High = 3,
}

export const PriorityLevelLookup: LookupDto[] = [
  { id: PriorityLevel.None, title: 'None' },
  { id: PriorityLevel.Low, title: 'Low' },
  { id: PriorityLevel.Medium, title: 'Medium' },
  { id: PriorityLevel.High, title: 'High' },
];
