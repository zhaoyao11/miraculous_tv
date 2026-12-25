/**
 * 认证控制器
 *
 * 处理 /auth/* 路由的 HTTP 请求
 * 负责参数提取、Cookie 设置、统一响应格式
 */

import type { Context, Next } from 'koa';
import { authService } from '../services/auth.service';
import { config } from '../config';
import { ApiCode, HttpCode } from '@miraculous-tv/shared';
import type { AccessTokenPayload } from '../utils/jwt';
import { getLogger } from '../utils/logger';

const logger = getLogger('auth-controller');

export class AuthController {
  /** POST /auth/register */
  async register(ctx: Context, _next: Next): Promise<void> {
    const { username, password } = ctx.request.body as {
      username: string;
      password: string;
    };

    // 参数校验
    if (!username || !password) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '用户名和密码不能为空', data: null };
      return;
    }

    logger.info(`注册请求: ${username}`);
    const { accessToken, refreshToken, user } = await authService.register(username, password);

    // 设置 refreshToken 到 httpOnly Cookie
    ctx.cookies.set(config.cookie.name, refreshToken, {
      httpOnly: config.cookie.httpOnly,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      maxAge: config.cookie.maxAge,
    });

    ctx.status = HttpCode.CREATED;
    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '注册成功',
      data: { accessToken, user },
    };
  }

  /** POST /auth/login */
  async login(ctx: Context, _next: Next): Promise<void> {
    const { username, password } = ctx.request.body as {
      username: string;
      password: string;
    };

    if (!username || !password) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '用户名和密码不能为空', data: null };
      return;
    }

    logger.info(`登录请求: ${username}`);
    const { accessToken, refreshToken, user } = await authService.login(username, password);

    ctx.cookies.set(config.cookie.name, refreshToken, {
      httpOnly: config.cookie.httpOnly,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      maxAge: config.cookie.maxAge,
    });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '登录成功',
      data: { accessToken, user },
    };
  }

  /** POST /auth/refresh */
  async refresh(ctx: Context, _next: Next): Promise<void> {
    const refreshToken = ctx.cookies.get(config.cookie.name);

    if (!refreshToken) {
      logger.warn('刷新失败: refreshToken 不存在');
      ctx.status = HttpCode.UNAUTHORIZED;
      ctx.body = { code: ApiCode.FAIL, message: 'refreshToken 不存在', data: null };
      return;
    }

    const { accessToken } = await authService.refresh(refreshToken);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '刷新成功',
      data: { accessToken },
    };
  }

  /**
   * GET /auth/profile
   *
   * 可选鉴权：带了有效 token 返回用户信息，没带或过期返回 null（游客）
   * 前端页面刷新时统一调此接口恢复登录态，无需单独调 refresh
   */
  async getProfile(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload | undefined;

    // 未登录或 token 过期，返回 null（游客状态）
    if (!payload) {
      ctx.body = {
        code: ApiCode.SUCCESS,
        message: 'success',
        data: null,
      };
      return;
    }

    const user = await authService.getProfile(payload.userId);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: 'success',
      data: user,
    };
  }

  /** POST /auth/logout */
  async logout(ctx: Context, _next: Next): Promise<void> {
    logger.info('用户登出');

    ctx.cookies.set(config.cookie.name, '', {
      httpOnly: config.cookie.httpOnly,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      maxAge: 0,
    });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '登出成功',
      data: null,
    };
  }
}

export const authController = new AuthController();
