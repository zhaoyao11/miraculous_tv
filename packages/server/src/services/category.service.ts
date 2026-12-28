/**
 * 分类服务层
 *
 * 负责分类的 CRUD 业务逻辑
 */

import { AppDataSource } from '../data-source';
import { Category } from '../entities/category.entity';
import { getLogger } from '../utils/logger';
import { ApiCode } from '@miraculous-tv/shared';

const logger = getLogger('category-service');

const categoryRepository = AppDataSource.getRepository(Category);

export class CategoryService {
  /** 获取所有分类（按 sort 排序） */
  async findAll(): Promise<Category[]> {
    return categoryRepository.find({ order: { sort: 'ASC' } });
  }

  /** 获取单个分类 */
  async findById(id: number): Promise<Category | null> {
    return categoryRepository.findOne({ where: { id } });
  }

  /** 创建分类 */
  async create(data: { name: string; icon?: string; sort?: number }): Promise<Category> {
    // 检查名称是否重复
    const existing = await categoryRepository.findOne({ where: { name: data.name } });
    if (existing) {
      const err = new Error('分类名称已存在') as Error & { status: number; code: number };
      err.status = 409;
      err.code = ApiCode.FAIL;
      throw err;
    }

    const category = categoryRepository.create({
      name: data.name,
      icon: data.icon || '',
      sort: data.sort ?? 0,
    });
    await categoryRepository.save(category);
    logger.info(`分类创建成功: id=${category.id}, name=${category.name}`);
    return category;
  }

  /** 更新分类 */
  async update(
    id: number,
    data: { name?: string; icon?: string; sort?: number },
  ): Promise<Category> {
    const category = await categoryRepository.findOne({ where: { id } });
    if (!category) {
      const err = new Error('分类不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    // 如果改了名称，检查是否重复
    if (data.name && data.name !== category.name) {
      const existing = await categoryRepository.findOne({ where: { name: data.name } });
      if (existing) {
        const err = new Error('分类名称已存在') as Error & { status: number; code: number };
        err.status = 409;
        err.code = ApiCode.FAIL;
        throw err;
      }
    }

    Object.assign(category, data);
    await categoryRepository.save(category);
    logger.info(`分类更新成功: id=${id}`);
    return category;
  }

  /** 删除分类 */
  async delete(id: number): Promise<void> {
    const category = await categoryRepository.findOne({ where: { id } });
    if (!category) {
      const err = new Error('分类不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    await categoryRepository.delete(id);
    logger.info(`分类删除成功: id=${id}`);
  }
}

export const categoryService = new CategoryService();
