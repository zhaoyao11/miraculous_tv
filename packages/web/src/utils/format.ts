/**
 * 格式化工具
 */

import dayjs from 'dayjs';

/**
 * 格式化日期时间为 yyyy-MM-dd HH:mm:ss
 *
 * 后端统一返回 ISO 8601 字符串（如 2026-12-28T08:00:00.000Z），
 * 前端展示时统一转换为此格式。
 *
 * @param value 日期字符串 / Date / 时间戳，无效值返回 '-'
 */
export function formatDateTime(value: string | Date | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '-';
  const d = dayjs(value);
  return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : '-';
}

/**
 * 空值展示：null / undefined / 空字符串 显示为 '-'，其余原样返回
 */
export function formatEmpty(value: unknown): string {
  if (value === null || value === undefined) return '-';
  const str = String(value).trim();
  return str === '' ? '-' : str;
}
