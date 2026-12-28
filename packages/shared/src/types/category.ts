/**
 * 分类信息
 */
export interface Category {
  id: number;
  name: string;
  /** 排序权重（越小越靠前） */
  sort: number;
  /** 是否在前台展示（false 则不返回给客户端） */
  visible: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * 创建分类请求
 */
export interface CreateCategoryRequest {
  name: string;
  sort?: number;
  visible?: boolean;
}

/**
 * 更新分类请求
 */
export interface UpdateCategoryRequest {
  name?: string;
  sort?: number;
  visible?: boolean;
}
