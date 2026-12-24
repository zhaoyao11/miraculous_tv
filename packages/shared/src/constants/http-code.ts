/**
 * HTTP 状态码枚举
 *
 * 用于网络层状态码，前后端共享
 * 参考：https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Status
 */
export enum HttpCode {
  // ==================== 2xx 成功 ====================
  /** OK — 请求成功 */
  OK = 200,
  /** Created — 资源创建成功（如注册、上传） */
  CREATED = 201,
  /** No Content — 成功但无返回内容（如删除操作） */
  NO_CONTENT = 204,

  // ==================== 3xx 重定向 ====================
  /** Not Modified — 资源未修改，使用缓存 */
  NOT_MODIFIED = 304,

  // ==================== 4xx 客户端错误 ====================
  /** Bad Request — 请求参数错误 */
  BAD_REQUEST = 400,
  /** Unauthorized — 未认证（需要登录） */
  UNAUTHORIZED = 401,
  /** Forbidden — 无权限（角色不够） */
  FORBIDDEN = 403,
  /** Not Found — 资源不存在 */
  NOT_FOUND = 404,
  /** Method Not Allowed — 请求方法不允许 */
  METHOD_NOT_ALLOWED = 405,
  /** Conflict — 资源冲突（如用户名已存在） */
  CONFLICT = 409,
  /** Payload Too Large — 上传文件过大 */
  PAYLOAD_TOO_LARGE = 413,
  /** Unprocessable Entity — 请求格式正确但语义错误 */
  UNPROCESSABLE_ENTITY = 422,
  /** Too Many Requests — 请求频率过高（限流） */
  TOO_MANY_REQUESTS = 429,

  // ==================== 5xx 服务端错误 ====================
  /** Internal Server Error — 服务器内部错误 */
  INTERNAL_SERVER_ERROR = 500,
  /** Not Implemented — 接口未实现 */
  NOT_IMPLEMENTED = 501,
  /** Bad Gateway — 网关错误 */
  BAD_GATEWAY = 502,
  /** Service Unavailable — 服务不可用 */
  SERVICE_UNAVAILABLE = 503,
  /** Gateway Timeout — 网关超时 */
  GATEWAY_TIMEOUT = 504,
}
