/**
 * 分类路由
 *
 * 挂载到 /api/categories
 *
 * - GET    /public     获取前台可见分类（所有用户可访问，仅 visible=true）
 * - GET    /           获取全部分类（仅管理员，含 visible=false）
 * - POST   /           创建分类（仅管理员）
 * - PUT    /:id        更新分类（仅管理员）
 * - DELETE /:id        删除分类（仅管理员）
 *
 * 注意：
 * - /public 需要加入鉴权白名单（可选鉴权），游客也能访问
 * - / 及 POST/PUT/DELETE 需要管理员权限（requireAdmin 中间件）
 */

import Router from 'koa-router';
import { categoryController } from '../controllers/category.controller';
import { requireAdmin } from '../middlewares';

const router = new Router({ prefix: '/api/categories' });

// 前台可见分类（游客可访问，白名单匹配 /api/categories/public）
router.get('/public', (ctx, next) => categoryController.findAllPublic(ctx, next));

// 全部分类（仅管理员）
router.get('/', requireAdmin(), (ctx, next) => categoryController.findAll(ctx, next));
router.post('/', requireAdmin(), (ctx, next) => categoryController.create(ctx, next));
router.put('/:id', requireAdmin(), (ctx, next) => categoryController.update(ctx, next));
router.delete('/:id', requireAdmin(), (ctx, next) => categoryController.delete(ctx, next));

export const categoryRoutes = router;
