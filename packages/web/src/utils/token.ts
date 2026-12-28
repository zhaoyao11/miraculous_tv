/**
 * Token 管理工具
 *
 * 双 Token 机制：
 * - accessToken：短期令牌，存 localStorage，用于接口鉴权
 *   - 存 localStorage 是为了页面刷新后不丢失，能直接恢复登录态
 *   - 过期后由响应拦截器捕获 401，自动调 refresh 换新 token
 * - refreshToken：长期令牌，由后端通过 httpOnly Cookie 设置，前端 JS 无法读取
 *   - 请求时浏览器自动携带（需 withCredentials: true）
 *   - 刷新接口由后端读取 Cookie 中的 refreshToken，返回新的 accessToken
 */

const STORAGE_KEY = 'access_token';

export function getAccessToken(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function setAccessToken(token: string): void {
  localStorage.setItem(STORAGE_KEY, token);
}

export function clearAccessToken(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * 判断是否"可能"已登录
 *
 * accessToken 存 localStorage，页面刷新后仍在。
 * 如果 token 已过期，请求时会 401 → 拦截器自动 refresh。
 */
export function isLoggedIn(): boolean {
  return !!getAccessToken();
}
