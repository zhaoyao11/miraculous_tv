/**
 * 用户管理路由
 *
 * 挂载到 /api/users
 * 所有接口都需要管理员权限（requireAdmin 中间件）
 *
 * - GET    /          获取用户列表（分页，支持关键词搜索）
 * - GET    /:id       获取单个用户信息
 * - PUT    /:id       更新用户信息（昵称、头像、简介、角色）
 * - DELETE /:id       删除用户
 */

import Router from 'koa-router';
import { userController } from '../controllers/user.controller';
import { requireAdmin } from '../middlewares';

const router = new Router({ prefix: '/api/users' });

router.get('/', requireAdmin(), (ctx, next) => userController.findAll(ctx, next));
router.get('/:id', requireAdmin(), (ctx, next) => userController.findById(ctx, next));
router.put('/:id', requireAdmin(), (ctx, next) => userController.update(ctx, next));
router.delete('/:id', requireAdmin(), (ctx, next) => userController.delete(ctx, next));

export const userRoutes = router;
