/**
 * 角色权限中间件
 *
 * 路由级中间件，用于在特定路由上强制要求管理员权限。
 * 使用方式：
 *   router.post('/', requireAdmin(), (ctx, next) => controller.create(ctx, next));
 */

import type { Context, Next } from 'koa';
import { HttpCode, ApiCode, Role } from '@miraculous-tv/shared';
import type { AccessTokenPayload } from '../utils/jwt';

/**
 * 要求管理员权限
 *
 * 挂在路由中间件链上，非管理员请求直接返回 403。
 * 必须在 authMiddleware（全局）之后使用，确保 ctx.state.user 已被解析。
 */
export function requireAdmin() {
  return async (ctx: Context, next: Next): Promise<void> => {
    const payload = ctx.state.user as AccessTokenPayload | undefined;

    if (!payload || payload.role !== Role.ADMIN) {
      ctx.status = HttpCode.FORBIDDEN;
      ctx.body = {
        code: ApiCode.FAIL,
        message: '无权限操作',
        data: null,
      };
      return;
    }

    await next();
  };
}
