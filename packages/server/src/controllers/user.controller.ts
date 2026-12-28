/**
 * 用户管理控制器
 *
 * 处理 /api/users/* 路由的 HTTP 请求（仅管理员）
 *
 * - GET    /          获取用户列表（分页，支持关键词搜索）
 * - GET    /:id       获取单个用户信息
 * - PUT    /:id       更新用户信息（昵称、头像、简介、角色）
 * - DELETE /:id       删除用户
 */

import type { Context, Next } from 'koa';
import { userService } from '../services/user.service';
import { ApiCode, HttpCode, Role } from '@miraculous-tv/shared';
import type { AccessTokenPayload } from '../utils/jwt';
import { getLogger } from '../utils/logger';

const logger = getLogger('user-controller');

export class UserController {
  /** GET /users — 获取用户列表（分页） */
  async findAll(ctx: Context, _next: Next): Promise<void> {
    const {
      page = '1',
      pageSize = '10',
      keyword,
    } = ctx.query as {
      page?: string;
      pageSize?: string;
      keyword?: string;
    };

    const result = await userService.findAll({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 10,
      keyword: keyword || undefined,
    });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: 'success',
      data: result,
    };
  }

  /** GET /users/:id — 获取单个用户信息 */
  async findById(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的用户 ID', data: null };
      return;
    }

    const user = await userService.findById(id);
    if (!user) {
      ctx.status = HttpCode.NOT_FOUND;
      ctx.body = { code: ApiCode.FAIL, message: '用户不存在', data: null };
      return;
    }

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: 'success',
      data: user,
    };
  }

  /** PUT /users/:id — 更新用户信息 */
  async update(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的用户 ID', data: null };
      return;
    }

    const { nickname, avatar, bio, role } = ctx.request.body as {
      nickname?: string;
      avatar?: string;
      bio?: string;
      role?: Role;
    };

    // 不允许管理员修改自己的角色（防止误降权）
    const currentUser = ctx.state.user as AccessTokenPayload;
    if (role !== undefined && currentUser.userId === id) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = {
        code: ApiCode.FAIL,
        message: '不能修改自己的角色',
        data: null,
      };
      return;
    }

    const user = await userService.update(id, { nickname, avatar, bio, role });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '更新成功',
      data: user,
    };
  }

  /** DELETE /users/:id — 删除用户 */
  async delete(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的用户 ID', data: null };
      return;
    }

    // 不允许管理员删除自己
    const currentUser = ctx.state.user as AccessTokenPayload;
    if (currentUser.userId === id) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = {
        code: ApiCode.FAIL,
        message: '不能删除自己',
        data: null,
      };
      return;
    }

    await userService.delete(id);
    logger.info(`用户软删除成功: id=${id}`);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '删除成功',
      data: null,
    };
  }
}

export const userController = new UserController();
