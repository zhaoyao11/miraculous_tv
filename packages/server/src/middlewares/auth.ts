/**
 * JWT 鉴权中间件（全局）
 *
 * 作为全局中间件统一挂载，通过白名单区分「可选鉴权」和「强制鉴权」：
 * - 白名单内的路径：带了 token 就解析挂到 ctx.state.user，没带或过期也放行
 * - 白名单外的路径：无 token 或 token 无效一律 401
 *
 * 白名单配置见 config.authWhitelist
 */

import type { Context, Next } from 'koa';
import { verifyAccessToken } from '../utils/jwt';
import type { AccessTokenPayload } from '../utils/jwt';
import { HttpCode, ApiCode } from '@miraculous-tv/shared';
import { config } from '../config';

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
 * 判断路径是否命中白名单（前缀匹配）
 */
function isWhitelisted(path: string): boolean {
  return config.authWhitelist.some((prefix) => path.startsWith(prefix));
}

/**
 * 尝试解析 token 并挂到 ctx.state.user
 * 解析失败不抛异常，返回 false
 */
function tryParseToken(ctx: Context): boolean {
  const authHeader = ctx.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;

  try {
    ctx.state.user = verifyAccessToken(authHeader.slice(7));
    return true;
  } catch {
    return false;
  }
}

/**
 * 全局鉴权中间件
 *
 * 白名单内 → 可选鉴权（尝试解析，不阻断）
 * 白名单外 → 强制鉴权（无 token 或无效 → 401）
 */
export async function authMiddleware(ctx: Context, next: Next): Promise<void> {
  // 白名单：可选鉴权，尝试解析但不阻断
  if (isWhitelisted(ctx.path)) {
    tryParseToken(ctx);
    await next();
    return;
  }

  // 非白名单：强制鉴权
  if (!tryParseToken(ctx)) {
    ctx.status = HttpCode.UNAUTHORIZED;
    ctx.body = {
      code: ApiCode.FAIL,
      message: '请先登录',
      data: null,
    };
    return;
  }

  await next();
}
