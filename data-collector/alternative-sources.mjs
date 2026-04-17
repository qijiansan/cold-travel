// ============================================================
// 多数据源价格采集 - 尝试多个可用 API
// ============================================================

import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 测试多个数据源
const SOURCES = [
  {
    name: 'Agoda',
    url: (city) => `https://www.agoda.com/zh-cn/search?city=${encodeURIComponent(city)}&checkin=2026-05-01&checkout=2026-05-03`,
    headers: { 'User-Agent': 'Mozilla/5.0' }
  },
  {
    name: 'TripAdvisor',
    url: (city) => `https://www.tripadvisor.cn/Hotels`,
    headers: { 'User-Agent': 'Mozilla/5.0' }
  }
];

// 测试网络连通性
async function testConnectivity() {
  console.log('🌐 测试网络连通性...\n');
  
  const tests = [
    { name: '百度', url: 'https://www.baidu.com' },
    { name: 'Google', url: 'https://www.google.com' },
    { name: 'Agoda', url: 'https://www.agoda.com' },
    { name: 'TripAdvisor', url: 'https://www.tripadvisor.cn' },
    { name: '携程', url: 'https://hotels.ctrip.com' },
    { name: '美团', url: 'https://hotel.meituan.com' }
  ];
  
  for (const test of tests) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(test.url, { 
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      clearTimeout(timeout);
      
      console.log(`✅ ${test.name}: ${response.status}`);
    } catch (error) {
      console.log(`❌ ${test.name}: ${error.message.split(':')[0]}`);
    }
  }
}

testConnectivity().then(() => {
  console.log('\n网络测试完成');
}).catch(console.error);
