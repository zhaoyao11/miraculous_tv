/**
 * 认证服务层
 *
 * 负责注册、登录、刷新 Token、获取用户信息、登出等业务逻辑
 */

import { AppDataSource } from '../data-source';
import { User } from '../entities/user.entity';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import type { AccessTokenPayload } from '../utils/jwt';
import { getLogger } from '../utils/logger';
import { Role, ApiCode } from '@miraculous-tv/shared';
import type { User as IUser } from '@miraculous-tv/shared';
import * as bcrypt from 'bcryptjs';
import { config } from '../config';

const logger = getLogger('auth-service');

const userRepository = AppDataSource.getRepository(User);

/**
 * 将实体转换为安全响应对象（排除 password）
 * password 字段设置了 select:false，正常查询不会带出，这里做类型转换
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

export class AuthService {
  /** 注册 */
  async register(
    username: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string; user: IUser }> {
    // 查重
    const existing = await userRepository.findOne({ where: { username } });
    if (existing) {
      const err = new Error('用户名已存在') as Error & { status: number; code: number };
      err.status = 409;
      err.code = ApiCode.FAIL;
      throw err;
    }

    // 创建用户
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = userRepository.create({
      username,
      password: hashedPassword,
      nickname: username, // 默认昵称同用户名
      role: Role.USER,
    });
    await userRepository.save(user);
    logger.info(`用户注册成功: ${username} (id=${user.id})`);

    // 签发 Token
    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      type: 'access',
    });
    const refreshToken = signRefreshToken({ userId: user.id, type: 'refresh' });

    return { accessToken, refreshToken, user: toSafeUser(user) };
  }

  /** 登录 */
  async login(
    username: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string; user: IUser }> {
    // 查询用户（需要带上 password 字段）
    const user = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.username = :username', { username })
      .getOne();

    if (!user) {
      const err = new Error('用户名或密码错误') as Error & { status: number };
      err.status = 401;
      throw err;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const err = new Error('用户名或密码错误') as Error & { status: number };
      err.status = 401;
      throw err;
    }

    // 签发 Token
    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      type: 'access',
    });
    const refreshToken = signRefreshToken({ userId: user.id, type: 'refresh' });

    logger.info(`用户登录成功: ${username} (id=${user.id})`);

    return { accessToken, refreshToken, user: toSafeUser(user) };
  }

  /** 刷新 accessToken */
  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    let payload: { userId: number; type: string };

    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      logger.warn('refreshToken 验证失败');
      const err = new Error('refreshToken 无效或已过期') as Error & { status: number };
      err.status = 401;
      throw err;
    }

    // 验证用户是否还存在
    const user = await userRepository.findOne({ where: { id: payload.userId } });
    if (!user) {
      const err = new Error('用户不存在') as Error & { status: number };
      err.status = 401;
      throw err;
    }

    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      type: 'access',
    });

    return { accessToken };
  }

  /** 获取用户信息 */
  async getProfile(userId: number): Promise<IUser> {
    const user = await userRepository.findOne({ where: { id: userId } });
    if (!user) {
      const err = new Error('用户不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }
    return toSafeUser(user);
  }
}

export const authService = new AuthService();
