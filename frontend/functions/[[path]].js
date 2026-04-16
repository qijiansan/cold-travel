// Cold Travel API - JavaScript version
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { HTTPException } from 'hono/http-exception';
import { jwtVerify } from 'jose';

// Helper function to parse JSON fields
function parseJsonField(field) {
  if (!field) return null;
  if (typeof field === 'string') {
    try { return JSON.parse(field); } catch { return null; }
  }
  return field;
}

// Create Hono app
const app = new Hono();

// CORS middleware
app.use('/api/*', cors({
  origin: ['https://travel.3tree.top', 'http://localhost:5173'],
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  exposeHeaders: ['X-Request-ID']
}));

// Content-Type header
app.use('/api/*', async (c, next) => {
  c.header('Content-Type', 'application/json; charset=utf-8');
  await next();
});

// Logger
app.use('/api/*', logger());

// Health check
app.get('/api/health', (c) => {
  return c.json({ success: true, data: { status: 'healthy', timestamp: Date.now(), version: '1.0.5' } });
});

// GET /api/cities
app.get('/api/cities', async (c) => {
  const requestId = crypto.randomUUID();
  c.header('X-Request-ID', requestId);
  
  try {
    console.log(`[${requestId}] GET /api/cities`);
    
    const page = parseInt(c.req.query('page') || '1');
    const limit = Math.min(parseInt(c.req.query('limit') || '20'), 100);
    const country = c.req.query('country');
    const province = c.req.query('province');
    const search = c.req.query('search');
    const sort = c.req.query('sort') || 'heat_score';
    const order = c.req.query('order') || 'desc';
    const isFeatured = c.req.query('is_featured');
    
    const validSorts = ['heat_score', 'view_count', 'favorite_count', 'name_cn'];
    const actualSort = validSorts.includes(sort) ? sort : 'heat_score';
    const actualOrder = order === 'asc' ? 'ASC' : 'DESC';
    
    const whereClauses = [];
    const bindParams = [];
    
    if (country) { whereClauses.push('country = ?'); bindParams.push(country); }
    if (province) { whereClauses.push('province = ?'); bindParams.push(province); }
    if (search) { whereClauses.push('(name_cn LIKE ? OR name_en LIKE ?)'); bindParams.push(`%${search}%`, `%${search}%`); }
    if (isFeatured !== undefined) { whereClauses.push('is_featured = ?'); bindParams.push(isFeatured === 'true' ? 1 : 0); }
    
    const whereClause = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';
    
    const countQuery = `SELECT COUNT(*) as total FROM cities ${whereClause}`;
    const countResult = await c.env.DB.prepare(countQuery).bind(...bindParams).first();
    const total = countResult?.total || 0;
    
    const offset = (page - 1) * limit;
    const dataQuery = `
      SELECT id, name_cn, name_en, country, province, latitude, longitude, description, best_season,
             tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured,
             avg_hotel_price, avg_flight_price, cold_score
      FROM cities ${whereClause}
      ORDER BY ${actualSort} ${actualOrder}
      LIMIT ? OFFSET ?
    `;
    
    const dataParams = [...bindParams, limit, offset];
    const { results } = await c.env.DB.prepare(dataQuery).bind(...dataParams).all();
    
    const cities = results.map((row) => ({
      ...row,
      tags: parseJsonField(row.tags) || [],
      image_gallery: parseJsonField(row.image_gallery) || [],
      best_season: parseJsonField(row.best_season) || null
    }));
    
    return c.json({
      success: true,
      data: {
        cities,
        pagination: { page, limit, total, total_pages: Math.ceil(total / limit) }
      }
    });
  } catch (error) {
    console.error('Get cities error:', error);
    return c.json({ success: false, error: { code: 'INTERNAL_ERROR', message: '获取城市列表失败' } }, 500);
  }
});

// GET /api/cities/:id
app.get('/api/cities/:id', async (c) => {
  const requestId = crypto.randomUUID();
  try {
    const id = c.req.param('id');
    if (!id || (!/^[0-9a-f-]{36}$/i.test(id) && !/^city_[a-z]+_\d+$/i.test(id))) {
      return c.json({ success: false, error: { code: 'NOT_FOUND', message: '城市不存在' } }, 404);
    }
    
    const city = await c.env.DB.prepare(
      `SELECT id, name_cn, name_en, country, province, latitude, longitude, timezone, description,
              best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at,
              avg_hotel_price, avg_flight_price, cold_score
       FROM cities WHERE id = ?`
    ).bind(id).first();
    
    if (!city) {
      return c.json({ success: false, error: { code: 'NOT_FOUND', message: '城市不存在' } }, 404);
    }
    
    return c.json({
      success: true,
      data: {
        city: {
          ...city,
          tags: parseJsonField(city.tags) || [],
          image_gallery: parseJsonField(city.image_gallery) || [],
          best_season: parseJsonField(city.best_season) || null,
          is_featured: city.is_featured === 1
        }
      }
    });
  } catch (error) {
    console.error('Get city error:', error);
    return c.json({ success: false, error: { code: 'INTERNAL_ERROR', message: '获取城市详情失败' } }, 500);
  }
});

// GET /api/heat/heatmap - 热力图数据（用于地图散点）
app.get('/api/heat/heatmap', async (c) => {
  try {
    const country = c.req.query('country');
    const whereClause = country ? 'WHERE country = ?' : '';
    const bindParams = country ? [country] : [];
    
    const { results } = await c.env.DB.prepare(
      `SELECT id, name_cn, latitude, longitude, heat_score, view_count, favorite_count, avg_hotel_price, avg_flight_price, cold_score
       FROM cities ${whereClause} ORDER BY heat_score DESC`
    ).bind(...bindParams).all();
    
    return c.json({
      success: true,
      data: {
        heatmap: results.map((row) => ({
          id: row.id,
          name_cn: row.name_cn,
          coordinates: [row.longitude, row.latitude],
          heat_score: row.heat_score,
          avg_hotel_price: row.avg_hotel_price,
          avg_flight_price: row.avg_flight_price,
          cold_score: row.cold_score
        }))
      }
    });
  } catch (error) {
    console.error('Get heatmap error:', error);
    return c.json({ success: false, error: { code: 'INTERNAL_ERROR', message: '获取热力图数据失败' } }, 500);
  }
});

// 404 Handler
app.notFound((c) => {
  return c.json({ success: false, error: { code: 'NOT_FOUND', message: '接口不存在' } }, 404);
});

// Error Handler
app.onError((err, c) => {
  console.error('App error:', err);
  if (err instanceof HTTPException) {
    return c.json({ success: false, error: { code: 'ERROR', message: err.message } }, err.status);
  }
  return c.json({ success: false, error: { code: 'INTERNAL_ERROR', message: '服务器内部错误' } }, 500);
});

// Main Pages Function handler
export async function onRequest(context) {
  const url = new URL(context.request.url);
  
  // API requests go to Hono app
  if (url.pathname.startsWith('/api/')) {
    return app.fetch(context.request, context.env, context);
  }
  
  // Non-API requests: serve static assets or SPA fallback
  if (url.pathname.startsWith('/assets/') || 
      url.pathname === '/vite.svg' || 
      url.pathname === '/china-map.json' ||
      url.pathname === '/china-full-map.json') {
    return context.env.ASSETS.fetch(context.request);
  }
  
  // SPA fallback
  return context.env.ASSETS.fetch(new URL('/index.html', context.request.url));
}
