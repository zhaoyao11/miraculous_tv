import request from './request';
import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  RefreshTokenResponse,
  User,
} from '@miraculous-tv/shared';

export const authApi = {
  /** 登录，后端通过 Set-Cookie 设置 refreshToken */
  login: (data: LoginRequest) => request.post<unknown, LoginResponse>('/auth/login', data),

  /** 注册 */
  register: (data: RegisterRequest) => request.post<unknown, LoginResponse>('/auth/register', data),

  /** 登出，后端清除 Cookie */
  logout: () => request.post<unknown, void>('/auth/logout'),

  /** 获取当前用户信息（可选鉴权，未登录返回 null） */
  getProfile: () => request.get<unknown, User | null>('/auth/profile'),

  /** 刷新 accessToken，refreshToken 由浏览器自动携带 Cookie */
  refresh: () => request.post<unknown, RefreshTokenResponse>('/auth/refresh'),
};
