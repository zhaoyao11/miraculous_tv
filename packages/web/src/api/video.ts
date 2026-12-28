import request from './request';
import type {
  Video,
  VideoQuery,
  PaginatedResponse,
  UploadVideoRequest,
  UpdateVideoRequest,
  PublishVideoRequest,
} from '@miraculous-tv/shared';

/** 视频列表项（带联表信息） */
type VideoWithRelations = Video & {
  nickname?: string;
  avatar?: string;
  categoryName?: string;
};

export const videoApi = {
  /** 上传视频文件 */
  upload: (file: File, onProgress?: (percent: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<unknown, { id: number; title: string; status: string }>(
      '/videos/upload',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 600000, // 10 分钟，视频上传可能较大
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
      },
    );
  },

  /** 公开视频列表（首页/搜索） */
  getList: (params: VideoQuery) =>
    request.get<unknown, PaginatedResponse<VideoWithRelations>>('/videos', { params }),

  /** 视频详情 */
  getById: (id: number) => request.get<unknown, VideoWithRelations>(`/videos/${id}`),

  /** 我的视频列表 */
  getMyVideos: (params: { page?: number; pageSize?: number }) =>
    request.get<unknown, PaginatedResponse<VideoWithRelations>>('/videos/user/mine', { params }),

  /** 编辑视频信息 */
  update: (id: number, data: UpdateVideoRequest) =>
    request.put<unknown, Video>(`/videos/${id}`, data),

  /** 发布视频（草稿 → 已发布） */
  publish: (id: number, data: PublishVideoRequest) =>
    request.post<unknown, Video>(`/videos/${id}/publish`, data),

  /** 切换公开/不公开 */
  toggleVisibility: (id: number) => request.post<unknown, Video>(`/videos/${id}/toggle-visibility`),

  /** 重试转码 */
  retry: (id: number) => request.post<unknown, Video>(`/videos/${id}/retry`),

  /** 删除视频 */
  delete: (id: number) => request.delete<unknown, void>(`/videos/${id}`),

  // ==================== 管理员接口 ====================

  /** 管理员下架 */
  adminUnpublish: (id: number) => request.post<unknown, Video>(`/videos/${id}/admin/unpublish`),

  /** 管理员重新上架 */
  adminRepublish: (id: number) => request.post<unknown, Video>(`/videos/${id}/admin/republish`),

  /** 管理员审核通过 */
  adminApprove: (id: number) => request.post<unknown, Video>(`/videos/${id}/admin/approve`),

  /** 管理员审核拒绝 */
  adminReject: (id: number) => request.post<unknown, Video>(`/videos/${id}/admin/reject`),
};
