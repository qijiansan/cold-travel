// Cold Travel - D1 数据库工具
// 路径：functions/utils/db.ts

import type { PaginationInfo } from '../types/index';

// ============================================
// 查询单条记录
// ============================================

export async function queryFirst<T = any>(
  db: D1Database,
  sql: string,
  params?: any[]
): Promise<T | null> {
  const result = await db.prepare(sql).bind(...(params || [])).first<T>();
  return result || null;
}

// ============================================
// 查询多条记录
// ============================================

export async function queryAll<T = any>(
  db: D1Database,
  sql: string,
  params?: any[]
): Promise<T[]> {
  const result = await db.prepare(sql).bind(...(params || [])).all<T>();
  return result.results || [];
}

// ============================================
// 执行写入操作
// ============================================

export async function execute(
  db: D1Database,
  sql: string,
  params?: any[]
): Promise<D1Result> {
  return db.prepare(sql).bind(...(params || [])).run();
}

// ============================================
// 分页查询
// ============================================

export interface QueryOptions {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderDir?: 'ASC' | 'DESC';
}

export async function queryPaginated<T = any>(
  db: D1Database,
  baseSql: string,
  params: any[] = [],
  options: QueryOptions = {}
): Promise<{ data: T[]; pagination: PaginationInfo }> {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 20, 100); // 最大 100
  const offset = (page - 1) * limit;
  
  // 构建排序子句
  let orderByClause = '';
  if (options.orderBy) {
    orderByClause = ` ORDER BY ${options.orderBy} ${options.orderDir || 'DESC'}`;
  }
  
  // 查询总数
  const countSql = `SELECT COUNT(*) as count FROM (${baseSql})`;
  const countResult = await queryFirst<{ count: number }>(db, countSql, params);
  const total = countResult?.count || 0;
  
  // 查询数据
  const dataSql = `${baseSql}${orderByClause} LIMIT ? OFFSET ?`;
  const dataParams = [...params, limit, offset];
  const data = await queryAll<T>(db, dataSql, dataParams);
  
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
    },
  };
}

// ============================================
// 事务执行
// ============================================

export async function transaction<T>(
  db: D1Database,
  statements: Array<{ sql: string; params?: any[] }>
): Promise<void> {
  // D1 不直接支持事务，使用批处理模拟
  const batchStatements = statements.map(stmt =>
    db.prepare(stmt.sql).bind(...(stmt.params || []))
  );
  
  await db.batch(batchStatements);
}

// ============================================
// 解析 JSON 字段
// ============================================

export function parseJsonField<T = any>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

// ============================================
// UUID 生成
// ============================================

export function generateUUID(): string {
  return crypto.randomUUID();
}

// ============================================
// 当前时间戳（毫秒）
// ============================================

export function now(): number {
  return Date.now();
}
