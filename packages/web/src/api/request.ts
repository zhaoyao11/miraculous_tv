/**
 * Axios 实例封装
 *
 */

import axios from 'axios';
import { message } from 'ant-design-vue';
import { getAccessToken, setAccessToken, clearAccessToken } from '@/utils/token';
import type { ApiResponse } from '@miraculous-tv/shared';
import { ApiCode, HttpCode } from '@miraculous-tv/shared';

export type { ApiResponse };

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  withCredentials: true, // 携带 Cookie（httpOnly refreshToken）
});

// ==================== 请求拦截器 ====================
request.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ==================== 响应拦截器 ====================
request.interceptors.response.use(
  (response): any => {
    const res = response.data as ApiResponse;

    // 业务错误
    if (res.code !== ApiCode.SUCCESS) {
      message.error(res.message || '请求失败');
      return Promise.reject(new Error(res.message || 'Error'));
    }

    return res.data;
  },
  async (error) => {
    const { response, config } = error;

    // 401 → 尝试刷新 accessToken
    if (response?.status === HttpCode.UNAUTHORIZED && !config._retry) {
      config._retry = true;

      try {
        // 并发锁：如果已经在刷新，等待同一个 Promise
        if (!refreshPromise) {
          refreshPromise = doRefresh();
        }

        const newAccessToken = await refreshPromise;
        setAccessToken(newAccessToken);

        // 用新 token 重发原请求
        config.headers.Authorization = `Bearer ${newAccessToken}`;
        return request(config);
      } catch {
        clearAccessToken();

        // 只有标记为 _requireAuth 的请求才跳转登录页
        // 可选鉴权的请求（如 getProfile）静默失败即可
        if (config._requireAuth) {
          redirectToLogin();
        }

        return Promise.reject(new Error('登录已过期'));
      } finally {
        refreshPromise = null;
      }
    }

    // 403
    if (response?.status === HttpCode.FORBIDDEN) {
      message.error('没有权限执行此操作');
    }

    // 其他错误
    const msg = response?.data?.message || '网络错误，请稍后重试';
    message.error(msg);

    return Promise.reject(error);
  },
);

// ==================== 刷新 Token 相关 ====================
let refreshPromise: Promise<string> | null = null;

/**
 * 调用刷新接口，后端从 Cookie 中读取 refreshToken，返回新的 accessToken
 * refreshToken 的轮换由后端负责（也可能同时 Set-Cookie 新的 refreshToken）
 */
async function doRefresh(): Promise<string> {
  const res = await axios.post<ApiResponse<{ accessToken: string }>>(
    '/api/auth/refresh',
    {},
    { withCredentials: true },
  );

  if (res.data.code !== ApiCode.SUCCESS) {
    throw new Error('刷新令牌失败');
  }

  return res.data.data.accessToken;
}

/**
 * 跳转登录页
 */
function redirectToLogin(): void {
  const currentPath = window.location.pathname + window.location.search;
  window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
}

export default request;
