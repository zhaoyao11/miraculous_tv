/**
 * JWT 工具函数
 *
 * 双 Token 机制：
 * - accessToken：短期令牌，存前端内存，用于接口鉴权
 * - refreshToken：长期令牌，存 httpOnly Cookie，用于刷新 accessToken
 */

import jwt from 'jsonwebtoken';
import { config } from '../config';

/** accessToken 载荷 */
export interface AccessTokenPayload {
  userId: number;
  username: string;
  role: string;
  type: 'access';
}

/** refreshToken 载荷 */
export interface RefreshTokenPayload {
  userId: number;
  type: 'refresh';
}

/** 签发 accessToken */
export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessTokenExpiresIn,
  });
}

/** 签发 refreshToken */
export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.refreshTokenExpiresIn,
  });
}

/** 验证 accessToken，失败抛异常 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, config.jwt.secret) as AccessTokenPayload;
}

/** 验证 refreshToken，失败抛异常 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, config.jwt.secret) as RefreshTokenPayload;
}
