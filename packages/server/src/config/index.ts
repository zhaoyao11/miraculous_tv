/**
 * 环境配置管理
 *
 * 通过 dotenv 读取 .env 文件，集中管理所有环境变量
 * 其他模块统一从此处导入 config，避免散落的 process.env 读取
 */

import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

export const config = {
  /** 运行环境 */
  env: nodeEnv,
  isDev: nodeEnv !== 'production',
  isProd: nodeEnv === 'production',

  /** 服务端口 */
  port: parseInt(process.env.PORT || '3000', 10),

  /** 数据库配置 */
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'miraculous_tv',
  },

  /** JWT 配置（双 Token 机制） */
  jwt: {
    /** JWT 签名密钥 */
    secret: process.env.JWT_SECRET || 'dev_secret_change_me',
    /** accessToken 过期时间（短期，如 15m / 2h） */
    accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '2h',
    /** refreshToken 过期时间（长期，如 7d / 30d） */
    refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  /** Cookie 配置（用于 httpOnly refreshToken） */
  cookie: {
    /** refreshToken Cookie 名称 */
    name: process.env.COOKIE_NAME || 'refresh_token',
    /** Cookie 有效期（毫秒，默认 7 天，与 refreshToken 保持一致） */
    maxAge: parseInt(process.env.COOKIE_MAX_AGE || '604800000', 10),
    /** 仅 HTTPS 传输（生产环境设为 true） */
    secure: nodeEnv === 'production',
    /** 仅 HTTP（防 XSS），开发环境设为 false 方便调试 */
    httpOnly: true,
    /** 同源策略（lax 允许顶部导航携带，none 允许跨域） */
    sameSite: (process.env.COOKIE_SAMESITE as 'lax' | 'none' | 'strict') || 'lax',
  },

  /** 阿里云 OSS 配置 */
  oss: {
    region: process.env.OSS_REGION || '',
    accessKeyId: process.env.OSS_ACCESS_KEY_ID || '',
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || '',
    bucket: process.env.OSS_BUCKET || '',
  },

  /** FFmpeg 路径 */
  ffmpegPath: process.env.FFMPEG_PATH || 'ffmpeg',

  /**
   * 鉴权白名单
   *
   * 命中白名单的路径走「可选鉴权」：带了 token 就解析，没带或过期也放行
   * 未命中的路径走「强制鉴权」：无 token 或 token 过期一律 401
   *
   * 使用前缀匹配，如 '/api/auth/profile' 匹配以该字符串开头的所有路径
   */
  authWhitelist: [
    '/api/auth/register', // 注册
    '/api/auth/login', // 登录
    '/api/auth/refresh', // 刷新 token
    '/api/auth/profile', // 获取用户信息（游客返回 null）
    '/api/categories/public', // 前台可见分类（游客可访问）
    '/api/videos', // 视频列表/详情（游客可访问）
  ],
} as const;

export type Config = typeof config;
