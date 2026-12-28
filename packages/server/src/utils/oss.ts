/**
 * 阿里云 OSS 工具
 *
 * 用于上传原始视频文件、转码产物（m3u8 + ts）和封面图片
 */

import OSS from 'ali-oss';
import path from 'path';
import { config } from '../config';
import { getLogger } from '../utils/logger';

const logger = getLogger('oss');

/** OSS 客户端单例 */
let client: OSS | null = null;

/**
 * 获取 OSS 客户端（懒加载单例）
 */
export function getOSSClient(): OSS {
  if (!client) {
    if (!config.oss.accessKeyId || !config.oss.accessKeySecret || !config.oss.bucket) {
      throw new Error(
        'OSS 配置不完整，请检查环境变量 OSS_REGION / OSS_ACCESS_KEY_ID / OSS_ACCESS_KEY_SECRET / OSS_BUCKET',
      );
    }
    client = new OSS({
      region: config.oss.region,
      accessKeyId: config.oss.accessKeyId,
      accessKeySecret: config.oss.accessKeySecret,
      bucket: config.oss.bucket,
    });
    logger.info('OSS 客户端已初始化');
  }
  return client;
}

/**
 * 生成 OSS Key（按日期分目录）
 *
 * @param prefix 目录前缀，如 'videos/original'
 * @param filename 文件名
 * @returns OSS Key，如 'videos/original/2026/01/abc123.mp4'
 */
export function generateOSSKey(prefix: string, filename: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const ext = path.extname(filename);
  const randomName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}/${year}/${month}/${randomName}${ext}`;
}

/**
 * 上传本地文件到 OSS
 *
 * @param ossKey OSS Key
 * @param localPath 本地文件路径
 * @returns 上传后的 OSS URL
 */
export async function uploadFile(ossKey: string, localPath: string): Promise<string> {
  const oss = getOSSClient();
  const result = await oss.put(ossKey, localPath);
  logger.info(`文件已上传到 OSS: ${ossKey}`);
  return result.url;
}

/**
 * 删除 OSS 上的文件
 *
 * @param ossKey OSS Key
 */
export async function deleteFile(ossKey: string): Promise<void> {
  const oss = getOSSClient();
  await oss.delete(ossKey);
  logger.info(`文件已从 OSS 删除: ${ossKey}`);
}
