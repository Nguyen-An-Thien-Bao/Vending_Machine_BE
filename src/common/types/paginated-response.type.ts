export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    itemPerPage: number;
    totalItems: number;
    totalPages: number;
  };
}
