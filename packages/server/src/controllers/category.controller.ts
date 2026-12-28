/**
 * 分类控制器
 *
 * 处理 /api/categories/* 路由的 HTTP 请求
 */

import type { Context, Next } from 'koa';
import { categoryService } from '../services/category.service';
import { ApiCode, HttpCode } from '@miraculous-tv/shared';
import { getLogger } from '../utils/logger';

const logger = getLogger('category-controller');

export class CategoryController {
  /** GET /categories — 获取所有分类（所有用户可访问） */
  async findAll(ctx: Context, _next: Next): Promise<void> {
    const categories = await categoryService.findAll();
    ctx.body = {
      code: ApiCode.SUCCESS,
      message: 'success',
      data: categories,
    };
  }

  /** POST /categories — 创建分类（仅管理员） */
  async create(ctx: Context, _next: Next): Promise<void> {
    const { name, icon, sort } = ctx.request.body as {
      name: string;
      icon?: string;
      sort?: number;
    };

    if (!name) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '分类名称不能为空', data: null };
      return;
    }

    logger.info(`创建分类: ${name}`);
    const category = await categoryService.create({ name, icon, sort });

    ctx.status = HttpCode.CREATED;
    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '创建成功',
      data: category,
    };
  }

  /** PUT /categories/:id — 更新分类（仅管理员） */
  async update(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的分类 ID', data: null };
      return;
    }

    const { name, icon, sort } = ctx.request.body as {
      name?: string;
      icon?: string;
      sort?: number;
    };

    const category = await categoryService.update(id, { name, icon, sort });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '更新成功',
      data: category,
    };
  }

  /** DELETE /categories/:id — 删除分类（仅管理员） */
  async delete(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的分类 ID', data: null };
      return;
    }

    await categoryService.delete(id);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '删除成功',
      data: null,
    };
  }
}

export const categoryController = new CategoryController();
