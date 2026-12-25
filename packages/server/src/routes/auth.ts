/**
 * 认证路由
 *
 * 挂载到 /api/auth
 * - POST /register  注册
 * - POST /login     登录
 * - POST /refresh   刷新 accessToken
 * - GET  /profile   获取当前用户信息（可选鉴权，游客返回 null）
 * - POST /logout    登出
 */

import Router from 'koa-router';
import { authController } from '../controllers/auth.controller';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/auth';

const router = new Router({ prefix: '/api/auth' });

// 公开接口
router.post('/register', (ctx, next) => authController.register(ctx, next));
router.post('/login', (ctx, next) => authController.login(ctx, next));
router.post('/refresh', (ctx, next) => authController.refresh(ctx, next));

// 可选鉴权接口（带 token 返回用户信息，不带返回游客状态）
router.get('/profile', optionalAuthMiddleware, (ctx, next) => authController.getProfile(ctx, next));

// 需要鉴权的接口
router.post('/logout', authMiddleware, (ctx, next) => authController.logout(ctx, next));

export const authRoutes = router;
