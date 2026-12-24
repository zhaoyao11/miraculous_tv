/**
 * API 业务状态码枚举
 *
 * code = 0 表示成功，非 0 表示业务错误
 * 与 HTTP 状态码分离，HTTP 状态码见 HttpCode
 *
 * 使用方式：
 * - 网络层错误（需要登录、无权限、资源不存在等）→ 设置 ctx.status = HttpCode.UNAUTHORIZED
 * - 业务层错误（用户名已存在、密码错误等）→ ctx.body.code = ApiCode.FAIL
 */
export enum ApiCode {
  /** 成功 */
  SUCCESS = 0,
  /** 通用业务错误（如用户名已存在、密码错误等） */
  FAIL = 1,
}
