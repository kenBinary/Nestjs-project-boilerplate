import { Result } from '../result/result.js';

export class ResultException extends Error {
  constructor(public readonly result: Result<unknown>) {
    super(result.error ?? `Result failed with status: ${result.status}`);
    this.name = 'ResultException';
  }
}
