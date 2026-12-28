import type { Role } from '../constants/role';
import type { PaginationQuery } from './common';

/**
 * 用户信息
 */
export interface User {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  bio: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

/**
 * 登录请求
 */
export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * 注册请求
 */
export interface RegisterRequest {
  username: string;
  password: string;
}

/**
 * 登录响应
 * accessToken 通过响应体返回，refreshToken 由后端通过 Set-Cookie httpOnly 设置
 */
export interface LoginResponse {
  accessToken: string;
  user: User;
}

/**
 * 刷新 Token 响应
 * 后端从 Cookie 中读取 refreshToken，返回新的 accessToken
 */
export interface RefreshTokenResponse {
  accessToken: string;
}

/**
 * 更新用户请求（管理员操作）
 */
export interface UpdateUserRequest {
  nickname?: string;
  avatar?: string;
  bio?: string;
  role?: Role;
}

/**
 * 用户列表查询参数
 */
export interface UserQuery extends PaginationQuery {
  /** 按用户名或昵称模糊搜索 */
  keyword?: string;
}
