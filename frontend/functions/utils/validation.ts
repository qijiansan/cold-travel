// Cold Travel - 输入验证工具
// 路径：functions/utils/validation.ts

// ============================================
// 验证结果类型
// ============================================

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// ============================================
// 验证邮箱格式
// ============================================

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ============================================
// 验证密码强度
// ============================================

export function validatePassword(password: string): ValidationResult {
  const errors: string[] = [];
  
  if (password.length < 6) {
    errors.push('密码长度至少 6 位');
  }
  if (password.length > 50) {
    errors.push('密码长度不能超过 50 位');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================
// 验证用户名
// ============================================

export function validateUsername(username: string): ValidationResult {
  const errors: string[] = [];
  
  if (username.length < 3) {
    errors.push('用户名至少 3 个字符');
  }
  if (username.length > 20) {
    errors.push('用户名不能超过 20 个字符');
  }
  if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username)) {
    errors.push('用户名只能包含字母、数字、下划线和中文');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================
// 验证 UUID 格式
// ============================================

export function validateUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

// ============================================
// 清理用户输入（防止 XSS）
// ============================================

export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

// ============================================
// 验证城市 ID
// ============================================

export function validateCityId(cityId: string): boolean {
  return validateUUID(cityId);
}

// ============================================
// 验证日期范围
// ============================================

export function validateDateRange(
  startDate: number,
  endDate: number
): ValidationResult {
  const errors: string[] = [];
  const now = Date.now();
  
  if (startDate < now) {
    errors.push('开始日期不能早于当前时间');
  }
  if (endDate <= startDate) {
    errors.push('结束日期必须晚于开始日期');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================
// 验证分页参数
// ============================================

export function validatePagination(
  page?: number,
  limit?: number
): { page: number; limit: number; errors: string[] } {
  const errors: string[] = [];
  
  let validPage = 1;
  let validLimit = 20;
  
  if (page !== undefined) {
    if (page < 1 || !Number.isInteger(page)) {
      errors.push('页码必须是大于 0 的整数');
    } else {
      validPage = page;
    }
  }
  
  if (limit !== undefined) {
    if (limit < 1 || limit > 100 || !Number.isInteger(limit)) {
      errors.push('每页数量必须在 1-100 之间');
    } else {
      validLimit = limit;
    }
  }
  
  return {
    page: validPage,
    limit: validLimit,
    errors,
  };
}

// ============================================
// 验证排序参数
// ============================================

export function validateSort(
  sort?: string,
  order?: string,
  allowedFields?: string[]
): { sort: string; order: 'ASC' | 'DESC'; errors: string[] } {
  const errors: string[] = [];
  
  const defaultAllowedFields = ['heat_score', 'view_count', 'favorite_count', 'name', 'created_at'];
  const fields = allowedFields || defaultAllowedFields;
  
  let validSort = 'heat_score';
  let validOrder: 'ASC' | 'DESC' = 'DESC';
  
  if (sort) {
    if (!fields.includes(sort)) {
      errors.push(`排序字段必须是以下之一：${fields.join(', ')}`);
    } else {
      validSort = sort;
    }
  }
  
  if (order) {
    const upperOrder = order.toUpperCase();
    if (upperOrder !== 'ASC' && upperOrder !== 'DESC') {
      errors.push('排序方向必须是 ASC 或 DESC');
    } else {
      validOrder = upperOrder as 'ASC' | 'DESC';
    }
  }
  
  return {
    sort: validSort,
    order: validOrder,
    errors,
  };
}

// ============================================
// 验证必填字段
// ============================================

export function validateRequired<T extends Record<string, any>>(
  data: T,
  fields: (keyof T)[]
): ValidationResult {
  const errors: string[] = [];
  
  for (const field of fields) {
    const value = data[field];
    if (value === undefined || value === null || value === '') {
      errors.push(`${String(field)} 是必填项`);
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
