// ============================================================
// Axios 实例配置
// ============================================================

import axios from 'axios';

/** API 基础地址 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://travel.3tree.top/api';

/** 请求超时时间 (ms) */
const TIMEOUT = 15000;

/** 创建 Axios 实例 */
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

export { apiClient, BASE_URL };
export default apiClient;
