import request from './request';
import type { User, UpdateUserRequest, UserQuery, PaginatedResponse } from '@miraculous-tv/shared';

export const userApi = {
  /** 获取用户列表（管理员，分页） */
  findAll: (params: UserQuery) =>
    request.get<unknown, PaginatedResponse<User>>('/users', { params }),

  /** 获取单个用户信息（管理员） */
  findById: (id: number) => request.get<unknown, User>(`/users/${id}`),

  /** 更新用户信息（管理员） */
  update: (id: number, data: UpdateUserRequest) => request.put<unknown, User>(`/users/${id}`, data),

  /** 删除用户（管理员） */
  delete: (id: number) => request.delete<unknown, void>(`/users/${id}`),
};
