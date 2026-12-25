/**
 * 统一日志配置
 *
 * 使用 log4js，按分类输出到不同目标
 *
 * 两种获取 logger 的方式：
 * - getLogger(category)：普通 logger，不带 traceId
 * - createLogger(category, traceId)：带 traceId 的包装 logger
 *   在请求链路中使用，每条日志自动带上 [traceId] 前缀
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

/** log4js Logger 实例的类型 */
type Log4jsLogger = log4js.Logger;

/** 日志方法参数类型 */
type LogArgs = Parameters<Log4jsLogger['info']>;

/**
 * 包装后的 logger 接口
 * 自动在每条日志前加上 [traceId] 前缀
 */
export interface TracedLogger {
  trace: (...args: LogArgs) => void;
  debug: (...args: LogArgs) => void;
  info: (...args: LogArgs) => void;
  warn: (...args: LogArgs) => void;
  error: (...args: LogArgs) => void;
  fatal: (...args: LogArgs) => void;
}

/**
 * 获取普通 logger（不带 traceId）
 * 用于应用启动、定时任务等非请求链路场景
 */
export function getLogger(category: string): Log4jsLogger {
  const logger = log4js.getLogger(category);
  logger.level = logLevel;
  return logger;
}

/**
 * 创建带 traceId 的 logger
 * 在请求链路中使用，每条日志自动带上 [traceId] 前缀
 *
 * @param category 分类名称（如 'auth-service'、'video-controller'）
 * @param traceId 请求链路 ID
 */
export function createLogger(category: string, traceId: string): TracedLogger {
  const logger = getLogger(category);
  const prefix = `[${traceId}]`;

  function wrap(method: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal') {
    return (...args: LogArgs) => {
      if (typeof args[0] === 'string') {
        logger[method](`${prefix} ${args[0]}`, ...args.slice(1));
      } else {
        logger[method](prefix, ...args);
      }
    };
  }

  return {
    trace: wrap('trace'),
    debug: wrap('debug'),
    info: wrap('info'),
    warn: wrap('warn'),
    error: wrap('error'),
    fatal: wrap('fatal'),
  };
}
