/**
 * 用户管理服务层
 *
 * 供后台管理端使用，负责用户列表查询、角色修改等
 * password 字段设置了 select:false，正常查询不会带出
 */

import { AppDataSource } from '../data-source';
import { User } from '../entities/user.entity';
import { getLogger } from '../utils/logger';
import { Role } from '@miraculous-tv/shared';
import type { User as IUser } from '@miraculous-tv/shared';

const logger = getLogger('user-service');

const userRepository = AppDataSource.getRepository(User);

/**
 * 将实体转换为安全响应对象（排除 password）
 */
function toSafeUser(user: User): IUser {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    avatar: user.avatar,
    bio: user.bio,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export class UserService {
  /**
   * 获取用户列表（分页）
   *
   * 支持按关键词搜索（用户名或昵称模糊匹配）
   */
  async findAll(params: {
    page: number;
    pageSize: number;
    keyword?: string;
  }): Promise<{ list: IUser[]; total: number }> {
    const { page, pageSize, keyword } = params;

    const qb = userRepository.createQueryBuilder('user');

    if (keyword) {
      qb.andWhere('(user.username LIKE :kw OR user.nickname LIKE :kw)', {
        kw: `%${keyword}%`,
      });
    }

    qb.orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [entities, total] = await qb.getManyAndCount();

    return {
      list: entities.map(toSafeUser),
      total,
    };
  }

  /** 获取单个用户信息 */
  async findById(id: number): Promise<IUser | null> {
    const user = await userRepository.findOne({ where: { id } });
    return user ? toSafeUser(user) : null;
  }

  /**
   * 更新用户信息（管理员操作）
   *
   * 目前支持修改昵称、头像、简介、角色
   */
  async update(
    id: number,
    data: { nickname?: string; avatar?: string; bio?: string; role?: Role },
  ): Promise<IUser> {
    const user = await userRepository.findOne({ where: { id } });
    if (!user) {
      const err = new Error('用户不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    // 不允许修改自己的角色（防止管理员误降权自己）
    // 此处仅做数据更新，自我保护逻辑在 controller 层通过 ctx.state.user 判断

    Object.assign(user, data);
    await userRepository.save(user);
    logger.info(`用户更新成功: id=${id}`);
    return toSafeUser(user);
  }

  /**
   * 软删除用户
   *
   * 不物理删除记录，仅填充 deletedAt。
   * 此后该用户的所有查询（登录、列表等）都会被 TypeORM 自动过滤，等价于"已删除"，
   * 但数据仍保留在库中，必要时可通过数据库恢复。
   *
   * 注意：username 唯一索引仍然占用，软删除后的用户名不可重新注册。
   */
  async delete(id: number): Promise<void> {
    const user = await userRepository.findOne({ where: { id } });
    if (!user) {
      const err = new Error('用户不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    await userRepository.softDelete(id);
    logger.info(`用户软删除成功: id=${id}`);
  }
}

export const userService = new UserService();
