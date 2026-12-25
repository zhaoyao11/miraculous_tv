/**
 * TraceID 中间件
 *
 * 职责：
 * 1. 读取请求头 X-Trace-Id（由 Nginx 网关注入）
 * 2. 如果没有则自动生成（开发环境或 Nginx 未配置）
 * 3. 将 traceId 挂到 ctx.state.traceId，供后续中间件/控制器/服务使用
 * 4. 在响应头中返回 X-Trace-Id，方便前端/排查问题时追踪
 */

import type { Context, Next } from 'koa';
import crypto from 'crypto';

/** 请求头中的 traceId 字段名 */
const TRACE_ID_HEADER = 'X-Trace-Id';

/**
 * 生成 traceId（UUID v4 去横线，32 位十六进制）
 */
function generateTraceId(): string {
  return crypto.randomUUID().replace(/-/g, '');
}

/**
 * TraceID 中间件
 * 必须放在所有业务中间件之前，确保后续都能拿到 traceId
 */
export async function traceIdMiddleware(ctx: Context, next: Next): Promise<void> {
  // 优先从请求头获取（Nginx 注入），否则自动生成
  const traceId = (ctx.headers[TRACE_ID_HEADER.toLowerCase()] as string) || generateTraceId();

  ctx.state.traceId = traceId;

  // 响应头返回 traceId，前端 Network 面板可见
  ctx.set(TRACE_ID_HEADER, traceId);

  await next();
}
