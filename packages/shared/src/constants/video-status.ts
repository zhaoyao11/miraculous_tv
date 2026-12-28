/**
 * 视频状态枚举
 *
 * 状态流转：
 *
 *   用户上传视频文件
 *         │
 *         ▼
 *   ┌───────────┐
 *   │ PROCESSING │ ← 转码中（FFmpeg 正在处理）
 *   └─────┬─────┘
 *         │
 *   ┌─────┴──────┐
 *   │ 转码成功     │ 转码失败
 *   ▼             ▼
 * ┌────────┐  ┌────────┐
 * │ DRAFT  │  │ FAILED │ ← 用户可重试 → PROCESSING
 * └───┬────┘  └────────┘
 *     │ 用户填写信息后点「发布」
 *     ▼
 * ┌─────────────────┐
 * │ PENDING_REVIEW  │ ← 机审中
 * └───────┬─────────┘
 *         │
 *   ┌─────┼──────────────┐
 *   │ 机审通过  │ 机审不确定  │ 机审拒绝
 *   ▼         ▼            ▼
 * ┌──────────┐ ┌───────────────┐ ┌──────────┐
 * │PUBLISHED │ │PENDING_MANUAL │ │ REJECTED │ ← 用户修改后重新提交 → PROCESSING
 * └────┬─────┘ └───────┬───────┘ └──────────┘
 *      │               │ 管理员人工审核
 *      │        ┌──────┴──────┐
 *      │        │ 通过        │ 拒绝
 *      │        ▼            ▼
 *      │   ┌──────────┐ ┌──────────┐
 *      │   │PUBLISHED │ │ REJECTED │
 *      │   └──────────┘ └──────────┘
 *      │
 *      ├─ 用户设为不公开 ──→ ┌────────┐ ←─ 用户重新公开 ──┐
 *      │                    │ PRIVATE │                    │
 *      │                    └────────┘                    │
 *      │                                                   │
 *      └─ 管理员下架 ──→ ┌─────────────┐ ←─ 管理员重新上架 ─┘
 *                       │ UNPUBLISHED │
 *                       └─────────────┘
 *
 * 状态说明：
 * - PROCESSING       转码中（刚上传，FFmpeg 正在处理）
 * - DRAFT            草稿（转码完成，用户尚未填写信息/发布，从未公开过）
 * - PENDING_REVIEW   待机审（用户已发布，阿里云内容安全 API 审核中）
 * - PENDING_MANUAL   待人工审核（机审不确定，需管理员复核）
 * - PUBLISHED        已发布（机审通过/管理员通过，公开可见）
 * - PRIVATE          不公开（用户主动设为不公开，可自行恢复）
 * - UNPUBLISHED      已下架（管理员强制下架，用户无法自行恢复）
 * - REJECTED         已拒绝（机审拒绝/管理员拒绝，用户可修改后重新提交）
 * - FAILED           转码失败（用户可重试）
 */
export enum VideoStatus {
  PROCESSING = 'PROCESSING',
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  PENDING_MANUAL = 'PENDING_MANUAL',
  PUBLISHED = 'PUBLISHED',
  PRIVATE = 'PRIVATE',
  UNPUBLISHED = 'UNPUBLISHED',
  REJECTED = 'REJECTED',
  FAILED = 'FAILED',
}
