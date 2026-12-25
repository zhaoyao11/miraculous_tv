/**
 * 统一日志配置
 *
 * 使用 log4js，按分类输出到不同目标
 *
 * 设计理念（对标 Spring Boot @Slf4j + MDC）：
 * - 业务代码只需 `const logger = getLogger('xxx')`，直接 `logger.info()` 即可
 * - traceId 通过 AsyncLocalStorage 在异步调用链中自动传递，无需手动传参
 * - 中间件层调用 runWithTraceId() 绑定一次，后续所有 logger 自动带上 [traceId]
 * - 非请求链路（启动、定时任务等）的日志不带 traceId，行为正常
 */

import log4js from 'log4js';
import { AsyncLocalStorage } from 'async_hooks';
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
 * AsyncLocalStorage：在异步调用链中传递 traceId
 *
 * 原理对标 Java 的 ThreadLocal：
 * - Java 每个请求一个线程，MDC 跟 ThreadLocal 绑定
 * - Node.js 单线程异步，用 AsyncLocalStorage 在 async 调用链中传递上下文
 * - 不同的并发请求各自有独立的 ALS 作用域，互不干扰
 */
const traceIdStorage = new AsyncLocalStorage<{ traceId: string }>();

/**
 * 在请求链路中绑定 traceId
 *
 * 在 traceId 中间件中调用：
 * ```ts
 * runWithTraceId(traceId, () => next());
 * ```
 * 后续所有通过 getLogger 获取的 logger 都会自动带上 [traceId]
 */
export function runWithTraceId<T>(traceId: string, fn: () => T | Promise<T>): T | Promise<T> {
  return traceIdStorage.run({ traceId }, fn);
}

/**
 * 获取当前异步上下文中的 traceId（如果存在）
 */
function getTraceId(): string | undefined {
  return traceIdStorage.getStore()?.traceId;
}

/**
 * 包装日志方法：自动从 ALS 读取 traceId 并拼前缀
 *
 * - 请求链路内：自动带上 [traceId] 前缀
 * - 请求链路外（启动、定时任务）：不带前缀，正常输出
 */
function wrapMethod(
  logger: Log4jsLogger,
  method: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal',
) {
  return (...args: LogArgs) => {
    const traceId = getTraceId();
    if (!traceId) {
      // 非请求链路，直接输出
      logger[method](...args);
      return;
    }
    // 请求链路，拼上 [traceId] 前缀
    const prefix = `[${traceId}]`;
    if (typeof args[0] === 'string') {
      logger[method](`${prefix} ${args[0]}`, ...args.slice(1));
    } else {
      logger[method](prefix, ...args);
    }
  };
}

/**
 * 包装后的 logger 接口（与 log4js Logger 方法签名一致）
 */
export type AppLogger = {
  trace: (...args: LogArgs) => void;
  debug: (...args: LogArgs) => void;
  info: (...args: LogArgs) => void;
  warn: (...args: LogArgs) => void;
  error: (...args: LogArgs) => void;
  fatal: (...args: LogArgs) => void;
};

/** 缓存已创建的 logger，避免重复包装 */
const loggerCache = new Map<string, AppLogger>();

/**
 * 获取 logger 实例
 *
 * 业务代码只需在模块顶层调用一次：
 * ```ts
 * const logger = getLogger('auth-service');
 * logger.info('用户登录成功');
 * ```
 *
 * - 请求链路内：自动带上 [traceId]（由 AsyncLocalStorage 传递）
 * - 请求链路外：不带 traceId，正常输出
 */
export function getLogger(category: string): AppLogger {
  // 命中缓存直接返回
  const cached = loggerCache.get(category);
  if (cached) return cached;

  const rawLogger = log4js.getLogger(category);
  rawLogger.level = logLevel;

  const wrapped: AppLogger = {
    trace: wrapMethod(rawLogger, 'trace'),
    debug: wrapMethod(rawLogger, 'debug'),
    info: wrapMethod(rawLogger, 'info'),
    warn: wrapMethod(rawLogger, 'warn'),
    error: wrapMethod(rawLogger, 'error'),
    fatal: wrapMethod(rawLogger, 'fatal'),
  };

  loggerCache.set(category, wrapped);
  return wrapped;
}
