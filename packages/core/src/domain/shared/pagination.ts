/** Offset paging shared by every list use case. */
export interface PageRequest {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export function normalisePage(input: Partial<PageRequest> | undefined): PageRequest {
  const page = Math.max(1, Math.trunc(input?.page ?? 1));
  const requested = Math.trunc(input?.pageSize ?? DEFAULT_PAGE_SIZE);
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, requested));
  return { page, pageSize, sortBy: input?.sortBy, sortDir: input?.sortDir === 'asc' ? 'asc' : 'desc' };
}
