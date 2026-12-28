/**
 * 视频服务层
 *
 * 负责视频的上传、查询、编辑、删除、发布、状态变更等业务逻辑
 */

import { AppDataSource } from '../data-source';
import { Video } from '../entities/video.entity';
import { User } from '../entities/user.entity';
import { Category } from '../entities/category.entity';
import { getLogger } from '../utils/logger';
import { ApiCode, VideoStatus } from '@miraculous-tv/shared';
import { normalizePage, normalizePageSize, getOffset } from '@miraculous-tv/shared';
import type { VideoQuery } from '@miraculous-tv/shared';
import type { PaginatedResponse } from '@miraculous-tv/shared';

const logger = getLogger('video-service');

const videoRepository = AppDataSource.getRepository(Video);
const userRepository = AppDataSource.getRepository(User);
const categoryRepository = AppDataSource.getRepository(Category);

/**
 * 将实体转换为安全响应对象（不暴露 originalKey、m3u8Key 等内部字段）
 */
function toSafeVideo(video: Video): Record<string, unknown> {
  return {
    id: video.id,
    title: video.title,
    description: video.description,
    cover: video.cover,
    playUrl: video.playUrl,
    duration: video.duration,
    status: video.status,
    viewCount: video.viewCount,
    likeCount: video.likeCount,
    commentCount: video.commentCount,
    userId: video.userId,
    categoryId: video.categoryId,
    createdAt: video.createdAt.toISOString(),
    updatedAt: video.updatedAt.toISOString(),
  };
}

export class VideoService {
  /**
   * 创建视频记录（上传文件后调用）
   *
   * 1. 创建 video 记录，status = PROCESSING
   * 2. 发送 Kafka 转码任务消息
   *
   * @param data 视频元数据
   * @param userId 上传者 ID
   * @returns 创建的 video 记录
   */
  async create(data: { title: string; originalKey: string }, userId: number): Promise<Video> {
    const video = videoRepository.create({
      title: data.title,
      originalKey: data.originalKey,
      status: VideoStatus.PROCESSING,
      userId,
      categoryId: null,
    });
    await videoRepository.save(video);
    logger.info(`视频记录创建成功: id=${video.id}, userId=${userId}, title=${data.title}`);

    // 发送 Kafka 转码任务（延迟导入避免循环依赖）
    const { sendTranscodeJob } = await import('../mq/kafka');
    await sendTranscodeJob({
      videoId: video.id,
      originalKey: data.originalKey,
      title: data.title,
    });

    return video;
  }

  /**
   * 获取公开视频列表（首页 / 搜索）
   *
   * 只返回 PUBLISHED 状态的视频
   */
  async getPublicList(query: VideoQuery): Promise<PaginatedResponse<Record<string, unknown>>> {
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const offset = getOffset(page, pageSize);

    let qb = videoRepository
      .createQueryBuilder('video')
      .leftJoin(User, 'user', 'user.id = video.user_id')
      .leftJoin(Category, 'category', 'category.id = video.category_id')
      .addSelect([
        'user.nickname AS nickname',
        'user.avatar AS avatar',
        'category.name AS categoryName',
      ])
      .where('video.status = :status', { status: VideoStatus.PUBLISHED })
      .orderBy('video.createdAt', 'DESC')
      .skip(offset)
      .take(pageSize);

    if (query.sort === 'hot') {
      qb = qb.orderBy('video.viewCount', 'DESC');
    }

    if (query.categoryId) {
      qb = qb.andWhere('video.category_id = :categoryId', { categoryId: query.categoryId });
    }

    if (query.keyword) {
      qb = qb.andWhere('(video.title LIKE :keyword OR video.description LIKE :keyword)', {
        keyword: `%${query.keyword}%`,
      });
    }

    if (query.userId) {
      qb = qb.andWhere('video.user_id = :userId', { userId: query.userId });
    }

    const result = await qb.getRawAndEntities();
    const total = await qb.getCount();

    const list = result.entities.map((video, index) => {
      const raw = result.raw[index];
      return {
        ...toSafeVideo(video),
        nickname: raw?.nickname || '',
        avatar: raw?.avatar || '',
        categoryName: raw?.categoryName || '',
      };
    });

    return { list, total, page, pageSize };
  }

  /**
   * 获取视频详情
   *
   * 公开视频所有人可看；非公开视频只有上传者和管理员可看
   */
  async getById(id: number, viewerUserId?: number): Promise<Record<string, unknown>> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    // 非公开视频，只有上传者和管理员可以查看详情
    if (video.status !== VideoStatus.PUBLISHED) {
      if (!viewerUserId || viewerUserId !== video.userId) {
        const err = new Error('视频不存在') as Error & { status: number };
        err.status = 404;
        throw err;
      }
    }

    // 联表查询上传者信息和分类信息
    const result = await videoRepository
      .createQueryBuilder('video')
      .leftJoin(User, 'user', 'user.id = video.user_id')
      .leftJoin(Category, 'category', 'category.id = video.category_id')
      .addSelect([
        'user.nickname AS nickname',
        'user.avatar AS avatar',
        'category.name AS categoryName',
      ])
      .where('video.id = :id', { id })
      .getRawOne();

    return {
      ...toSafeVideo(video),
      nickname: result?.nickname || '',
      avatar: result?.avatar || '',
      categoryName: result?.categoryName || '',
    };
  }

  /**
   * 获取用户的视频列表（我的视频）
   *
   * 返回所有状态的视频
   */
  async getMyVideos(
    userId: number,
    query: VideoQuery,
  ): Promise<PaginatedResponse<Record<string, unknown>>> {
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const offset = getOffset(page, pageSize);

    const qb = videoRepository
      .createQueryBuilder('video')
      .leftJoin(User, 'user', 'user.id = video.user_id')
      .leftJoin(Category, 'category', 'category.id = video.category_id')
      .addSelect([
        'user.nickname AS nickname',
        'user.avatar AS avatar',
        'category.name AS categoryName',
      ])
      .where('video.user_id = :userId', { userId })
      .orderBy('video.createdAt', 'DESC')
      .skip(offset)
      .take(pageSize);

    const result = await qb.getRawAndEntities();
    const total = await qb.getCount();
    const list = result.entities.map((video, index) => {
      const raw = result.raw[index];
      return {
        ...toSafeVideo(video),
        nickname: raw?.nickname || '',
        avatar: raw?.avatar || '',
        categoryName: raw?.categoryName || '',
      };
    });

    return { list, total, page, pageSize };
  }

  /**
   * 更新视频信息
   *
   * 仅 DRAFT / PUBLISHED / PRIVATE 状态可编辑
   */
  async update(
    id: number,
    userId: number,
    data: { title?: string; description?: string; categoryId?: number },
  ): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.userId !== userId) {
      const err = new Error('无权操作') as Error & { status: number };
      err.status = 403;
      throw err;
    }

    // 仅草稿、已发布、不公开状态可编辑
    const editableStatuses = [VideoStatus.DRAFT, VideoStatus.PUBLISHED, VideoStatus.PRIVATE];
    if (!editableStatuses.includes(video.status)) {
      const err = new Error('当前状态不允许编辑') as Error & { status: number; code: number };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    // 校验分类是否存在
    if (data.categoryId !== undefined && data.categoryId !== null) {
      const category = await categoryRepository.findOne({ where: { id: data.categoryId } });
      if (!category) {
        const err = new Error('分类不存在') as Error & { status: number; code: number };
        err.status = 400;
        err.code = ApiCode.FAIL;
        throw err;
      }
    }

    Object.assign(video, data);
    await videoRepository.save(video);
    logger.info(`视频更新成功: id=${id}`);
    return video;
  }

  /**
   * 发布视频（从草稿 → 待机审）
   *
   * 仅 DRAFT 状态可发布
   */
  async publish(
    id: number,
    userId: number,
    data: { title: string; description?: string; categoryId?: number },
  ): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.userId !== userId) {
      const err = new Error('无权操作') as Error & { status: number };
      err.status = 403;
      throw err;
    }

    if (video.status !== VideoStatus.DRAFT) {
      const err = new Error('仅草稿状态的视频可以发布') as Error & { status: number; code: number };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    // 校验分类
    if (data.categoryId !== undefined && data.categoryId !== null) {
      const category = await categoryRepository.findOne({ where: { id: data.categoryId } });
      if (!category) {
        const err = new Error('分类不存在') as Error & { status: number; code: number };
        err.status = 400;
        err.code = ApiCode.FAIL;
        throw err;
      }
    }

    // 更新视频信息 + 状态变为待机审
    video.title = data.title;
    video.description = data.description || '';
    video.categoryId = data.categoryId ?? null;
    video.status = VideoStatus.PENDING_REVIEW;
    await videoRepository.save(video);
    logger.info(`视频发布（进入机审）: id=${id}`);

    // TODO: 调用阿里云内容安全 API 进行机审
    // 机审通过 → PUBLISHED
    // 机审不确定 → PENDING_MANUAL
    // 机审拒绝 → REJECTED
    // 暂时直接设为 PUBLISHED
    video.status = VideoStatus.PUBLISHED;
    await videoRepository.save(video);
    logger.info(`视频机审通过（暂时跳过机审）: id=${id}`);

    return video;
  }

  /**
   * 切换视频公开/不公开
   *
   * PUBLISHED → PRIVATE（用户设为不公开）
   * PRIVATE → PUBLISHED（用户重新公开）
   */
  async toggleVisibility(id: number, userId: number): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.userId !== userId) {
      const err = new Error('无权操作') as Error & { status: number };
      err.status = 403;
      throw err;
    }

    if (video.status === VideoStatus.PUBLISHED) {
      video.status = VideoStatus.PRIVATE;
    } else if (video.status === VideoStatus.PRIVATE) {
      video.status = VideoStatus.PUBLISHED;
    } else {
      const err = new Error('当前状态不允许切换可见性') as Error & { status: number; code: number };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    await videoRepository.save(video);
    logger.info(`视频可见性切换: id=${id}, status=${video.status}`);
    return video;
  }

  /**
   * 重试转码（FAILED → PROCESSING）
   */
  async retryTranscode(id: number, userId: number): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.userId !== userId) {
      const err = new Error('无权操作') as Error & { status: number };
      err.status = 403;
      throw err;
    }

    if (video.status !== VideoStatus.FAILED && video.status !== VideoStatus.REJECTED) {
      const err = new Error('仅失败或被拒绝的视频可以重试') as Error & {
        status: number;
        code: number;
      };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    video.status = VideoStatus.PROCESSING;
    await videoRepository.save(video);

    // 重新发送转码任务
    const { sendTranscodeJob } = await import('../mq/kafka');
    await sendTranscodeJob({
      videoId: video.id,
      originalKey: video.originalKey,
      title: video.title,
    });

    logger.info(`视频重试转码: id=${id}`);
    return video;
  }

  /**
   * 删除视频
   *
   * 用户只能删除自己的视频
   */
  async delete(id: number, userId: number): Promise<void> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.userId !== userId) {
      const err = new Error('无权操作') as Error & { status: number };
      err.status = 403;
      throw err;
    }

    await videoRepository.delete(id);
    logger.info(`视频删除成功: id=${id}`);

    // TODO: 删除 OSS 上的文件（原始文件 + 转码产物 + 封面）
  }

  /**
   * 管理员下架视频（PUBLISHED → UNPUBLISHED）
   */
  async adminUnpublish(id: number): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.status !== VideoStatus.PUBLISHED) {
      const err = new Error('仅已发布的视频可以下架') as Error & { status: number; code: number };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    video.status = VideoStatus.UNPUBLISHED;
    await videoRepository.save(video);
    logger.info(`管理员下架视频: id=${id}`);
    return video;
  }

  /**
   * 管理员重新上架视频（UNPUBLISHED → PUBLISHED）
   */
  async adminRepublish(id: number): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.status !== VideoStatus.UNPUBLISHED) {
      const err = new Error('仅已下架的视频可以重新上架') as Error & {
        status: number;
        code: number;
      };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    video.status = VideoStatus.PUBLISHED;
    await videoRepository.save(video);
    logger.info(`管理员重新上架视频: id=${id}`);
    return video;
  }

  /**
   * 管理员人工审核通过（PENDING_MANUAL → PUBLISHED）
   */
  async adminApprove(id: number): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.status !== VideoStatus.PENDING_MANUAL) {
      const err = new Error('仅待人工审核的视频可以通过') as Error & {
        status: number;
        code: number;
      };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    video.status = VideoStatus.PUBLISHED;
    await videoRepository.save(video);
    logger.info(`管理员审核通过: id=${id}`);
    return video;
  }

  /**
   * 管理员人工审核拒绝（PENDING_MANUAL → REJECTED）
   */
  async adminReject(id: number): Promise<Video> {
    const video = await videoRepository.findOne({ where: { id } });
    if (!video) {
      const err = new Error('视频不存在') as Error & { status: number };
      err.status = 404;
      throw err;
    }

    if (video.status !== VideoStatus.PENDING_MANUAL) {
      const err = new Error('仅待人工审核的视频可以拒绝') as Error & {
        status: number;
        code: number;
      };
      err.status = 400;
      err.code = ApiCode.FAIL;
      throw err;
    }

    video.status = VideoStatus.REJECTED;
    await videoRepository.save(video);
    logger.info(`管理员审核拒绝: id=${id}`);
    return video;
  }

  /**
   * 处理转码结果（Kafka Consumer 回调）
   *
   * Worker 转码完成后通过 Kafka 回报结果，此方法更新数据库。
   * 幂等性：仅当 status = PROCESSING 时才更新，避免覆盖已变更的状态。
   */
  async handleTranscodeResult(result: {
    videoId: number;
    status: string;
    playUrl?: string;
    coverUrl?: string;
    duration?: number;
    m3u8Key?: string;
    error?: string;
  }): Promise<void> {
    const video = await videoRepository.findOne({ where: { id: result.videoId } });
    if (!video) {
      logger.warn(`转码结果回调：视频不存在 videoId=${result.videoId}`);
      return;
    }

    // 幂等性检查：仅 PROCESSING 状态才更新
    if (video.status !== VideoStatus.PROCESSING) {
      logger.info(
        `转码结果回调：视频已不在 PROCESSING 状态，丢弃结果 videoId=${result.videoId}, currentStatus=${video.status}`,
      );
      return;
    }

    if (result.status === VideoStatus.DRAFT) {
      video.status = VideoStatus.DRAFT;
      video.playUrl = result.playUrl || '';
      video.cover = result.coverUrl || '';
      video.duration = result.duration || 0;
      video.m3u8Key = result.m3u8Key || '';
      logger.info(`转码成功: videoId=${result.videoId}`);
    } else {
      video.status = VideoStatus.FAILED;
      logger.error(`转码失败: videoId=${result.videoId}, error=${result.error}`);
    }

    await videoRepository.save(video);
  }

  /**
   * 增加浏览量
   */
  async incrementViewCount(id: number): Promise<void> {
    await videoRepository.increment({ id }, 'viewCount', 1);
  }
}

export const videoService = new VideoService();
