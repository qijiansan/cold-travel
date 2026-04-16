// Cold Travel - 统一响应格式化
// 路径：functions/utils/response.ts

import { ApiResponse, ApiError } from '../types/index';

// ============================================
// 成功响应
// ============================================

export function success<T>(data: T, message?: string, status: number = 200): Response {
  const response: ApiResponse<T> = {
    success: true,
    data,
  };
  
  if (message) {
    response.message = message;
  }
  
  return Response.json(response, { 
    status,
    headers: corsHeaders()
  });
}

// ============================================
// 错误响应
// ============================================

export function error(
  code: string, 
  message: string, 
  details?: any, 
  status: number = 400
): Response {
  const apiError: ApiError = {
    code,
    message,
  };
  
  if (details) {
    apiError.details = details;
  }
  
  const response: ApiResponse = {
    success: false,
    error: apiError,
  };
  
  return Response.json(response, { 
    status,
    headers: corsHeaders()
  });
}

// ============================================
// 快捷错误响应
// ============================================

export function notFound(resource: string = 'Resource'): Response {
  return error(
    'NOT_FOUND',
    `${resource}不存在`,
    null,
    404
  );
}

export function unauthorized(code: string = 'UNAUTHORIZED', message?: string): Response {
  return error(
    code,
    message || '未授权访问',
    null,
    401
  );
}

export function forbidden(message?: string): Response {
  return error(
    'FORBIDDEN',
    message || '没有权限执行此操作',
    null,
    403
  );
}

export function badRequest(message: string, details?: any): Response {
  return error(
    'INVALID_INPUT',
    message,
    details,
    400
  );
}

export function conflict(code: string, message: string): Response {
  return error(
    code,
    message,
    null,
    409
  );
}

export function rateLimitExceeded(retryAfter?: number): Response {
  const headers: HeadersInit = {
    ...corsHeaders(),
  };
  
  if (retryAfter) {
    (headers as Record<string, string>)['Retry-After'] = retryAfter.toString();
  }
  
  return error(
    'RATE_LIMIT_EXCEEDED',
    '请求频率超限，请稍后重试',
    { retry_after: retryAfter },
    429
  );
}

export function internalError(message?: string): Response {
  return error(
    'INTERNAL_ERROR',
    message || '服务器内部错误',
    null,
    500
  );
}

// ============================================
// CORS 响应头
// ============================================

function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Request-ID',
    'Access-Control-Expose-Headers': 'X-Request-ID',
  };
}

// ============================================
// 204 No Content 响应
// ============================================

export function noContent(): Response {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(),
  });
}
