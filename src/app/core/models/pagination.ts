export interface PageResult<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
  responseTimeMs: number | null;
}