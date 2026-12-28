/**
 * 分类路由
 *
 * 挂载到 /api/categories
 *
 * - GET    /          获取所有分类（所有用户可访问）
 * - POST   /          创建分类（仅管理员）
 * - PUT    /:id       更新分类（仅管理员）
 * - DELETE /:id       删除分类（仅管理员）
 *
 * 注意：GET / 需要加入鉴权白名单（可选鉴权），游客也能访问
 */

import Router from 'koa-router';
import { categoryController } from '../controllers/category.controller';
import { requireAdmin } from '../middlewares';

const router = new Router({ prefix: '/api/categories' });

router.get('/', (ctx, next) => categoryController.findAll(ctx, next));
router.post('/', requireAdmin(), (ctx, next) => categoryController.create(ctx, next));
router.put('/:id', requireAdmin(), (ctx, next) => categoryController.update(ctx, next));
router.delete('/:id', requireAdmin(), (ctx, next) => categoryController.delete(ctx, next));

export const categoryRoutes = router;
