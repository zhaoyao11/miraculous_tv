/**
 * 视频路由
 *
 * 挂载到 /api/videos
 *
 * 公开接口（白名单，游客可访问）：
 * - GET    /                  视频列表（只返回 PUBLISHED）
 * - GET    /:id              视频详情（PUBLISHED 所有人可看，非公开仅上传者）
 *
 * 需登录接口：
 * - POST   /upload           上传视频
 * - GET    /user/mine        我的视频列表
 * - PUT    /:id              编辑视频信息
 * - DELETE /:id              删除视频
 * - POST   /:id/publish      发布视频（草稿 → 机审 → 已发布）
 * - POST   /:id/toggle-visibility  切换公开/不公开
 * - POST   /:id/retry        重试转码
 *
 * 管理员接口：
 * - POST   /:id/admin/unpublish   下架
 * - POST   /:id/admin/republish   重新上架
 * - POST   /:id/admin/approve     审核通过
 * - POST   /:id/admin/reject      审核拒绝
 */

import Router from 'koa-router';
import { videoController } from '../controllers/video.controller';
import { requireAdmin } from '../middlewares';

const router = new Router({ prefix: '/api/videos' });

// 公开接口
router.get('/', (ctx, next) => videoController.getPublicList(ctx, next));
router.get('/:id', (ctx, next) => videoController.getById(ctx, next));

// 需登录接口
router.post('/upload', (ctx, next) => videoController.upload(ctx, next));
router.get('/user/mine', (ctx, next) => videoController.getMyVideos(ctx, next));
router.put('/:id', (ctx, next) => videoController.update(ctx, next));
router.delete('/:id', (ctx, next) => videoController.delete(ctx, next));
router.post('/:id/publish', (ctx, next) => videoController.publish(ctx, next));
router.post('/:id/toggle-visibility', (ctx, next) => videoController.toggleVisibility(ctx, next));
router.post('/:id/retry', (ctx, next) => videoController.retry(ctx, next));

// 管理员接口
router.post('/:id/admin/unpublish', requireAdmin(), (ctx, next) =>
  videoController.adminUnpublish(ctx, next),
);
router.post('/:id/admin/republish', requireAdmin(), (ctx, next) =>
  videoController.adminRepublish(ctx, next),
);
router.post('/:id/admin/approve', requireAdmin(), (ctx, next) =>
  videoController.adminApprove(ctx, next),
);
router.post('/:id/admin/reject', requireAdmin(), (ctx, next) =>
  videoController.adminReject(ctx, next),
);

export const videoRoutes = router;
