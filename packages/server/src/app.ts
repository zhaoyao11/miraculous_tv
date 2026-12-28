/**
 * Koa 应用入口
 *
 * 职责：
 * 1. 初始化数据库连接
 * 2. 注册全局中间件（JSON 解析、日志、静态文件）
 * 3. 挂载业务路由
 * 4. 启动 HTTP 服务
 */

import 'reflect-metadata';

import Koa from 'koa';
import koaBody from 'koa-body';
import staticServe from 'koa-static';
import path from 'path';
import { config } from './config';
import { AppDataSource } from './data-source';
import { authRoutes, categoryRoutes, videoRoutes, userRoutes } from './routes';
import { traceIdMiddleware, authMiddleware } from './middlewares';
import { getLogger } from './utils/logger';
import { ApiCode, HttpCode } from '@miraculous-tv/shared';

const logger = getLogger('app');

async function bootstrap(): Promise<void> {
  // 1. 初始化数据库
  logger.info('正在连接数据库...');
  await AppDataSource.initialize();
  logger.info('数据库连接成功');

  // 2. 创建 Koa 应用
  const app = new Koa();

  // 3. 全局中间件
  // traceId 中间件必须放在最前面，确保后续所有中间件/路由都能拿到 traceId
  app.use(traceIdMiddleware);

  app.use(
    koaBody({
      multipart: true,
      formidable: {
        maxFileSize: 500 * 1024 * 1024, // 500MB（视频上传）
        uploadDir: path.join(__dirname, '../uploads'),
        keepExtensions: true,
      },
    }),
  );

  // 静态文件服务（放在鉴权之前，静态资源不走鉴权）
  app.use(
    staticServe(path.join(__dirname, '../public'), {
      maxage: config.isProd ? 1000 * 60 * 60 * 24 : 0, // 生产环境缓存 1 天
    }),
  );

  // 全局鉴权中间件（白名单内的接口可选鉴权，白名单外强制鉴权）
  app.use(authMiddleware);

  // 4. 全局错误处理
  app.use(async (ctx, next) => {
    try {
      await next();
    } catch (err) {
      const error = err as Error & { status?: number };
      const errorLogger = getLogger('app-error');
      errorLogger.error('未捕获的异常:', error);
      ctx.status = error.status || HttpCode.INTERNAL_SERVER_ERROR;
      ctx.body = {
        code: ApiCode.FAIL,
        message: config.isProd ? '服务器内部错误' : error.message,
        data: null,
      };
    }
  });

  // 5. 业务路由
  app.use(authRoutes.routes()).use(authRoutes.allowedMethods());
  app.use(categoryRoutes.routes()).use(categoryRoutes.allowedMethods());
  app.use(videoRoutes.routes()).use(videoRoutes.allowedMethods());
  app.use(userRoutes.routes()).use(userRoutes.allowedMethods());

  // 6. 启动 Kafka Consumer（监听转码结果）
  // Kafka 连接失败不阻断 HTTP 服务启动，后台会自动重试
  try {
    const { startTranscodeResultConsumer } = await import('./mq/kafka');
    const { videoService } = await import('./services/video.service');
    await startTranscodeResultConsumer((result) => videoService.handleTranscodeResult(result));
  } catch (err) {
    logger.error('Kafka Consumer 启动失败，HTTP 服务仍将启动，Kafka 会自动重试连接:', err as Error);
  }

  // 7. 启动 HTTP 服务
  app.listen(config.port, () => {
    logger.info(`🚀 服务已启动: http://localhost:${config.port} (${config.env})`);
  });
}

bootstrap().catch((err) => {
  logger.fatal('应用启动失败:', err);
  process.exit(1);
});
