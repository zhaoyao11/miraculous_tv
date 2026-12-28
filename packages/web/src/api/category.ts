import request from './request';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '@miraculous-tv/shared';

export const categoryApi = {
  /** 获取所有分类 */
  findAll: () => request.get<unknown, Category[]>('/categories'),

  /** 创建分类（管理员） */
  create: (data: CreateCategoryRequest) => request.post<unknown, Category>('/categories', data),

  /** 更新分类（管理员） */
  update: (id: number, data: UpdateCategoryRequest) =>
    request.put<unknown, Category>(`/categories/${id}`, data),

  /** 删除分类（管理员） */
  delete: (id: number) => request.delete<unknown, void>(`/categories/${id}`),
};
