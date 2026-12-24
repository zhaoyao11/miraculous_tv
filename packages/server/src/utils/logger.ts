/**
 * 统一日志配置
 *
 * 使用 log4js，按分类输出到不同目标
 * 各模块通过 getLogger('category') 获取 logger 实例
 *
 * 使用方式：
 *   import { getLogger } from '@/utils/logger';
 *   const logger = getLogger('auth');
 *   logger.info('用户登录成功');
 */

import log4js from 'log4js';
import { config } from '../config';

// 统一日志级别
const logLevel = config.isDev ? 'debug' : 'info';

log4js.configure({
  appenders: {
    // 控制台输出（所有环境都用）
    console: {
      type: 'console',
      layout: {
        type: 'pattern',
        pattern: '%[%d{ISO8601} [%p] %c -%] %m',
      },
    },
    // 错误日志文件（仅生产环境）
    errorFile: {
      type: 'file',
      filename: 'logs/error.log',
      maxLogSize: 10 * 1024 * 1024, // 10MB
      backups: 5,
      level: 'error',
    },
    // 全部日志文件（仅生产环境）
    appFile: {
      type: 'file',
      filename: 'logs/app.log',
      maxLogSize: 10 * 1024 * 1024, // 10MB
      backups: 5,
    },
  },
  categories: {
    default: {
      appenders: config.isProd ? ['console', 'appFile', 'errorFile'] : ['console'],
      level: logLevel,
    },
  },
});

/**
 * 获取指定分类的 logger
 * @param category 分类名称，通常取模块名（如 'app'、'auth'、'database'）
 */
export function getLogger(category: string): log4js.Logger {
  const logger = log4js.getLogger(category);
  logger.level = logLevel;
  return logger;
}
