/**
 * 认证路由
 *
 * 挂载到 /api/auth
 * 鉴权由全局 authMiddleware 统一处理，路由层无需再挂中间件
 * 白名单（可选鉴权）：/register、/login、/refresh、/profile
 * 非白名单（强制鉴权）：/logout 及后续新增的需登录接口
 *
 * - POST /register  注册
 * - POST /login     登录
 * - POST /refresh   刷新 accessToken
 * - GET  /profile   获取当前用户信息（可选鉴权，游客返回 null）
 * - POST /logout    登出（强制鉴权）
 */

import Router from 'koa-router';
import { authController } from '../controllers/auth.controller';

const router = new Router({ prefix: '/api/auth' });

router.post('/register', (ctx, next) => authController.register(ctx, next));
router.post('/login', (ctx, next) => authController.login(ctx, next));
router.post('/refresh', (ctx, next) => authController.refresh(ctx, next));
router.get('/profile', (ctx, next) => authController.getProfile(ctx, next));
router.post('/logout', (ctx, next) => authController.logout(ctx, next));

export const authRoutes = router;
