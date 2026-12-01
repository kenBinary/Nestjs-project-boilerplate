export class PaginatedList<T> {
  items: T[];
  pageNumber: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;

  private constructor(
    items: T[],
    count: number,
    pageNumber: number,
    pageSize: number,
  ) {
    this.items = items;
    this.pageNumber = pageNumber;
    this.totalCount = count;
    this.totalPages = Math.ceil(count / pageSize);
    this.hasPreviousPage = pageNumber > 1;
    this.hasNextPage = pageNumber < this.totalPages;
  }

  static create<T>(
    items: T[],
    count: number,
    pageNumber: number,
    pageSize: number,
  ): PaginatedList<T> {
    return new PaginatedList<T>(items, count, pageNumber, pageSize);
  }
}
