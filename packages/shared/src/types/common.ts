/**
 * 后端统一响应格式
 *
 * 所有 API 接口返回此格式：
 * {
 *   "code": 0,        // 0 = 成功，非 0 = 业务错误
 *   "message": "success",
 *   "data": {}        // 业务数据
 * }
 */
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

/**
 * 分页查询基础参数
 */
export interface PaginationQuery {
  page: number;
  pageSize: number;
}

/**
 * 分页响应
 */
export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
