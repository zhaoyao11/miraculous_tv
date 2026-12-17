/**
 * API 业务状态码
 *
 * code = 0 表示成功，非 0 表示业务错误
 * HTTP 状态码用于网络层错误（401/403/404/500 等）
 */
export enum ApiCode {
  /** 成功 */
  SUCCESS = 0,
  /** 通用业务错误 */
  FAIL = 1,
  /** 参数校验失败 */
  PARAM_ERROR = 400,
  /** 未认证（需要登录） */
  UNAUTHORIZED = 401,
  /** 无权限（角色不够） */
  FORBIDDEN = 403,
  /** 资源不存在 */
  NOT_FOUND = 404,
  /** 资源冲突（如用户名已存在） */
  CONFLICT = 409,
  /** 服务器内部错误 */
  INTERNAL_ERROR = 500,
}
