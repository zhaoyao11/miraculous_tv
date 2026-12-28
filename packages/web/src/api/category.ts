import request from './request';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '@miraculous-tv/shared';

export const categoryApi = {
  /** 获取前台可见分类（游客可访问，仅 visible=true） */
  findAllPublic: () => request.get<unknown, Category[]>('/categories/public'),

  /** 获取全部分类（仅管理员，含 visible=false） */
  findAllAdmin: () => request.get<unknown, Category[]>('/categories'),

  /** 创建分类（管理员） */
  create: (data: CreateCategoryRequest) => request.post<unknown, Category>('/categories', data),

  /** 更新分类（管理员） */
  update: (id: number, data: UpdateCategoryRequest) =>
    request.put<unknown, Category>(`/categories/${id}`, data),

  /** 删除分类（管理员） */
  delete: (id: number) => request.delete<unknown, void>(`/categories/${id}`),
};
