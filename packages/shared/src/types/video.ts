import type { VideoStatus } from '../constants/video-status';
import type { PaginationQuery } from './common';

/**
 * 视频信息（前端展示用）
 */
export interface Video {
  id: number;
  title: string;
  description: string;
  cover: string;
  playUrl: string;
  duration: number;
  status: VideoStatus;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  userId: number;
  /** 上传者昵称（联表查询时填充） */
  nickname?: string;
  /** 上传者头像（联表查询时填充） */
  avatar?: string;
  categoryId: number | null;
  /** 分类名称（联表查询时填充） */
  categoryName?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 视频列表查询参数
 */
export interface VideoQuery extends PaginationQuery {
  /** 按分类筛选 */
  categoryId?: number;
  /** 按关键词搜索（标题模糊匹配） */
  keyword?: string;
  /** 按上传者筛选 */
  userId?: number;
  /** 排序方式：latest（最新）/ hot（热门） */
  sort?: 'latest' | 'hot';
}

/**
 * 上传视频请求（上传文件后填写的信息）
 */
export interface UploadVideoRequest {
  title: string;
  description?: string;
  categoryId?: number;
  tags?: string[];
}

/**
 * 编辑视频请求
 */
export interface UpdateVideoRequest {
  title?: string;
  description?: string;
  categoryId?: number;
  tags?: string[];
}

/**
 * 发布视频请求（从草稿发布，触发机审）
 */
export interface PublishVideoRequest {
  title: string;
  description?: string;
  categoryId?: number;
  tags?: string[];
}

/**
 * 转码任务数据
 *
 * 由 server 投递到 Kafka topic: video-transcode，worker 消费
 */
export interface TranscodeJobData {
  /** 视频记录 ID */
  videoId: number;
  /** 原始视频在 OSS 中的 Key */
  originalKey: string;
  /** 视频标题（用于日志） */
  title: string;
}

/**
 * 转码结果数据
 *
 * 由 worker 投递到 Kafka topic: video-transcode-result，server 消费
 */
export interface TranscodeResult {
  /** 视频记录 ID */
  videoId: number;
  /** 转码状态：DRAFT（成功）/ FAILED（失败） */
  status: VideoStatus;
  /** 播放地址（转码成功时填充） */
  playUrl?: string;
  /** 封面地址（转码成功时填充） */
  coverUrl?: string;
  /** 视频时长，单位秒（转码成功时填充） */
  duration?: number;
  /** m3u8 在 OSS 中的 Key（转码成功时填充） */
  m3u8Key?: string;
  /** 失败原因（转码失败时填充） */
  error?: string;
}
