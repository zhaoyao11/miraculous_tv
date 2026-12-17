/**
 * 计算分页偏移量
 */
export function getOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

/**
 * 计算总页数
 */
export function getTotalPages(total: number, pageSize: number): number {
  return Math.ceil(total / pageSize);
}

/**
 * 规范化页码
 */
export function normalizePage(page: unknown, defaultPage = 1): number {
  const p = Number(page);
  if (Number.isNaN(p) || p < 1) return defaultPage;
  return Math.floor(p);
}

/**
 * 规范化每页条数
 */
export function normalizePageSize(size: unknown, defaultSize = 10, maxSize = 50): number {
  const s = Number(size);
  if (Number.isNaN(s) || s < 1) return defaultSize;
  return Math.min(Math.floor(s), maxSize);
}
