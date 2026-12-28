/**
 * 分类信息
 */
export interface Category {
  id: number;
  name: string;
  icon: string;
  sort: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * 创建分类请求
 */
export interface CreateCategoryRequest {
  name: string;
  icon?: string;
  sort?: number;
}

/**
 * 更新分类请求
 */
export interface UpdateCategoryRequest {
  name?: string;
  icon?: string;
  sort?: number;
}
