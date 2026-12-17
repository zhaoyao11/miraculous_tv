/**
 * Token 管理工具
 *
 * 双 Token 机制：
 * - accessToken：短期令牌，存内存，用于接口鉴权
 * - refreshToken：长期令牌，由后端通过 httpOnly Cookie 设置，前端 JS 无法读取
 *   - 请求时浏览器自动携带（需 withCredentials: true）
 *   - 刷新接口由后端读取 Cookie 中的 refreshToken，返回新的 accessToken
 */

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string): void {
  accessToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
}

/**
 * 判断是否"可能"已登录
 * accessToken 刷新页面后丢失，所以只要内存中还有 token 就算已登录
 * 页面刷新后需调用 /auth/refresh 尝试恢复登录态
 */
export function isLoggedIn(): boolean {
  return !!accessToken;
}
