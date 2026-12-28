/**
 * 视频控制器
 *
 * 处理 /api/videos/* 路由的 HTTP 请求
 */

import type { Context, Next } from 'koa';
import { videoService } from '../services/video.service';
import { ApiCode, HttpCode } from '@miraculous-tv/shared';
import type { AccessTokenPayload } from '../utils/jwt';
import { getLogger } from '../utils/logger';
import { generateOSSKey, uploadFile } from '../utils/oss';
import path from 'path';

const logger = getLogger('video-controller');

/** 允许的视频文件扩展名 */
const ALLOWED_EXTENSIONS = ['.mp4', '.avi', '.mov', '.mkv', '.flv', '.wmv'];

export class VideoController {
  /**
   * POST /videos/upload — 上传视频
   *
   * 接收视频文件，上传到 OSS，创建 video 记录，发送 Kafka 转码任务
   */
  async upload(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload;

    const files = ctx.request.files;
    if (!files || !files.file) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '请选择视频文件', data: null };
      return;
    }

    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    const ext = path.extname(file.originalFilename || '').toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '不支持的视频格式', data: null };
      return;
    }

    // 上传原始文件到 OSS
    const originalKey = generateOSSKey('videos/original', file.originalFilename || `video${ext}`);
    const ossUrl = await uploadFile(originalKey, file.filepath);

    logger.info(`文件上传到 OSS: ${originalKey}, url=${ossUrl}`);

    // 创建 video 记录 + 发送转码任务
    const title = file.originalFilename ? path.parse(file.originalFilename).name : '未命名视频';
    const video = await videoService.create({ title, originalKey }, payload.userId);

    ctx.status = HttpCode.CREATED;
    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '上传成功，正在转码',
      data: {
        id: video.id,
        title: video.title,
        status: video.status,
      },
    };
  }

  /**
   * GET /videos — 公开视频列表（首页 / 搜索）
   *
   * 游客可访问，只返回 PUBLISHED 状态的视频
   */
  async getPublicList(ctx: Context, _next: Next): Promise<void> {
    const query = {
      page: parseInt(ctx.query.page as string, 10) || 1,
      pageSize: parseInt(ctx.query.pageSize as string, 10) || 10,
      categoryId: ctx.query.categoryId ? parseInt(ctx.query.categoryId as string, 10) : undefined,
      keyword: ctx.query.keyword as string | undefined,
      userId: ctx.query.userId ? parseInt(ctx.query.userId as string, 10) : undefined,
      sort: (ctx.query.sort as 'latest' | 'hot') || 'latest',
    };

    const result = await videoService.getPublicList(query);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: 'success',
      data: result,
    };
  }

  /**
   * GET /videos/:id — 视频详情
   *
   * 游客可访问（仅 PUBLISHED），非公开视频需要登录且为上传者
   */
  async getById(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的视频 ID', data: null };
      return;
    }

    const payload = ctx.state.user as AccessTokenPayload | undefined;
    const viewerUserId = payload?.userId;

    const video = await videoService.getById(id, viewerUserId);

    // 增加浏览量（异步，不阻塞响应）
    videoService.incrementViewCount(id).catch((err) => {
      logger.error('增加浏览量失败:', err as Error);
    });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: 'success',
      data: video,
    };
  }

  /**
   * PUT /videos/:id — 编辑视频信息
   */
  async update(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload;
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的视频 ID', data: null };
      return;
    }

    const { title, description, categoryId } = ctx.request.body as {
      title?: string;
      description?: string;
      categoryId?: number;
    };

    const video = await videoService.update(id, payload.userId, { title, description, categoryId });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '更新成功',
      data: video,
    };
  }

  /**
   * POST /videos/:id/publish — 发布视频（从草稿 → 待机审 → 已发布）
   */
  async publish(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload;
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的视频 ID', data: null };
      return;
    }

    const { title, description, categoryId } = ctx.request.body as {
      title: string;
      description?: string;
      categoryId?: number;
    };

    if (!title) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '标题不能为空', data: null };
      return;
    }

    const video = await videoService.publish(id, payload.userId, {
      title,
      description,
      categoryId,
    });

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '发布成功',
      data: video,
    };
  }

  /**
   * POST /videos/:id/toggle-visibility — 切换公开/不公开
   */
  async toggleVisibility(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload;
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的视频 ID', data: null };
      return;
    }

    const video = await videoService.toggleVisibility(id, payload.userId);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '操作成功',
      data: video,
    };
  }

  /**
   * POST /videos/:id/retry — 重试转码
   */
  async retry(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload;
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的视频 ID', data: null };
      return;
    }

    const video = await videoService.retryTranscode(id, payload.userId);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '已重新提交转码',
      data: video,
    };
  }

  /**
   * DELETE /videos/:id — 删除视频
   */
  async delete(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload;
    const id = parseInt(ctx.params.id, 10);
    if (Number.isNaN(id)) {
      ctx.status = HttpCode.BAD_REQUEST;
      ctx.body = { code: ApiCode.FAIL, message: '无效的视频 ID', data: null };
      return;
    }

    await videoService.delete(id, payload.userId);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '删除成功',
      data: null,
    };
  }

  /**
   * GET /videos/user/mine — 我的视频列表
   */
  async getMyVideos(ctx: Context, _next: Next): Promise<void> {
    const payload = ctx.state.user as AccessTokenPayload;

    const query = {
      page: parseInt(ctx.query.page as string, 10) || 1,
      pageSize: parseInt(ctx.query.pageSize as string, 10) || 10,
      sort: (ctx.query.sort as 'latest' | 'hot') || 'latest',
    };

    const result = await videoService.getMyVideos(payload.userId, query);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: 'success',
      data: result,
    };
  }

  // ==================== 管理员接口 ====================

  /**
   * POST /videos/:id/admin/unpublish — 管理员下架
   */
  async adminUnpublish(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    const video = await videoService.adminUnpublish(id);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '下架成功',
      data: video,
    };
  }

  /**
   * POST /videos/:id/admin/republish — 管理员重新上架
   */
  async adminRepublish(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    const video = await videoService.adminRepublish(id);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '上架成功',
      data: video,
    };
  }

  /**
   * POST /videos/:id/admin/approve — 管理员审核通过
   */
  async adminApprove(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    const video = await videoService.adminApprove(id);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '审核通过',
      data: video,
    };
  }

  /**
   * POST /videos/:id/admin/reject — 管理员审核拒绝
   */
  async adminReject(ctx: Context, _next: Next): Promise<void> {
    const id = parseInt(ctx.params.id, 10);
    const video = await videoService.adminReject(id);

    ctx.body = {
      code: ApiCode.SUCCESS,
      message: '已拒绝',
      data: video,
    };
  }
}

export const videoController = new VideoController();
