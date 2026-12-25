/**
 * JWT 鉴权中间件
 *
 * 从 Authorization 头解析 Bearer token，验证后将用户信息挂到 ctx.state.user
 * 需要登录的路由在路由级别挂载此中间件
 */

import type { Context, Next } from 'koa';
import { verifyAccessToken } from '../utils/jwt';
import type { AccessTokenPayload } from '../utils/jwt';
import { HttpCode } from '@miraculous-tv/shared';
import { ApiCode } from '@miraculous-tv/shared';

/** 扩展 Koa Context 类型，增加 state.user */
declare module 'koa' {
  interface DefaultContext {
    state: {
      user?: AccessTokenPayload;
      traceId?: string;
    };
  }
}

/**
 * 鉴权中间件
 * 验证失败返回 401，验证成功将 payload 挂到 ctx.state.user
 */
export async function authMiddleware(ctx: Context, next: Next): Promise<void> {
  const authHeader = ctx.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    ctx.status = HttpCode.UNAUTHORIZED;
    ctx.body = {
      code: ApiCode.FAIL,
      message: '请先登录',
      data: null,
    };
    return;
  }

  const token = authHeader.slice(7);

  try {
    ctx.state.user = verifyAccessToken(token);
    await next();
  } catch {
    ctx.status = HttpCode.UNAUTHORIZED;
    ctx.body = {
      code: ApiCode.FAIL,
      message: '登录已过期，请重新登录',
      data: null,
    };
  }
}

/**
 * 可选鉴权中间件
 *
 * 带了 token 就解析并挂到 ctx.state.user，没带或过期就跳过，不返回 401
 * 适用于游客也能访问、但登录后返回更多数据的接口（如首页、个人主页等）
 */
export async function optionalAuthMiddleware(ctx: Context, next: Next): Promise<void> {
  const authHeader = ctx.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      ctx.state.user = verifyAccessToken(token);
    } catch {
      // token 过期或无效，不阻断请求，ctx.state.user 保持 undefined
    }
  }

  await next();
}
