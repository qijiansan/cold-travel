-- Cold Travel Platform - D1 Database Schema
-- Cloudflare D1 (SQLite-compatible)
-- Generated: 2026-04-11

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- ============================================
-- 1. Users Table - 用户表
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,              -- UUID
    email TEXT UNIQUE NOT NULL,       -- 邮箱（登录用）
    username TEXT UNIQUE NOT NULL,    -- 用户名
    password_hash TEXT NOT NULL,      -- bcrypt 加密密码
    avatar_url TEXT,                  -- 头像 URL
    bio TEXT,                         -- 个人简介
    created_at INTEGER NOT NULL,      -- Unix timestamp (ms)
    updated_at INTEGER NOT NULL,      -- Unix timestamp (ms)
    last_login_at INTEGER,            -- 最后登录时间
    status TEXT DEFAULT 'active'      -- active | banned | deleted
);

-- Indexes for users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- ============================================
-- 2. Cities Table - 城市数据表
-- ============================================
CREATE TABLE IF NOT EXISTS cities (
    id TEXT PRIMARY KEY,              -- UUID
    name_cn TEXT NOT NULL,            -- 中文名
    name_en TEXT NOT NULL,            -- 英文名
    country TEXT NOT NULL,            -- 国家
    province TEXT,                    -- 省份/州
    latitude REAL NOT NULL,           -- 纬度
    longitude REAL NOT NULL,          -- 经度
    timezone TEXT,                    -- 时区
    description TEXT,                 -- 城市描述
    best_season TEXT,                 -- 最佳旅行季节
    tags TEXT,                        -- JSON 数组：["历史","美食","自然风光"]
    image_url TEXT,                   -- 封面图 URL
    image_gallery TEXT,               -- JSON 数组：图片 URLs
    heat_score INTEGER DEFAULT 0,     -- 热度分数 (0-100)
    view_count INTEGER DEFAULT 0,     -- 浏览次数
    favorite_count INTEGER DEFAULT 0, -- 收藏次数
    is_featured INTEGER DEFAULT 0,    -- 是否推荐 (0/1)
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

-- Indexes for cities
CREATE INDEX IF NOT EXISTS idx_cities_country ON cities(country);
CREATE INDEX IF NOT EXISTS idx_cities_heat_score ON cities(heat_score DESC);
CREATE INDEX IF NOT EXISTS idx_cities_featured ON cities(is_featured);
CREATE INDEX IF NOT EXISTS idx_cities_name_cn ON cities(name_cn);

-- ============================================
-- 3. Favorites Table - 收藏表
-- ============================================
CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY,              -- UUID
    user_id TEXT NOT NULL,            -- 用户 ID
    city_id TEXT NOT NULL,            -- 城市 ID
    created_at INTEGER NOT NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    UNIQUE(user_id, city_id)          -- 防止重复收藏
);

-- Indexes for favorites
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_city_id ON favorites(city_id);

-- ============================================
-- 4. Itineraries Table - 行程表
-- ============================================
CREATE TABLE IF NOT EXISTS itineraries (
    id TEXT PRIMARY KEY,              -- UUID
    user_id TEXT NOT NULL,            -- 用户 ID
    title TEXT NOT NULL,              -- 行程标题
    description TEXT,                 -- 行程描述
    city_id TEXT NOT NULL,            -- 目的地城市 ID
    start_date INTEGER NOT NULL,      -- 开始日期 (Unix timestamp)
    end_date INTEGER NOT NULL,        -- 结束日期 (Unix timestamp)
    days INTEGER NOT NULL,            -- 行程天数
    budget REAL,                      -- 预算
    currency TEXT DEFAULT 'CNY',      -- 货币单位
    status TEXT DEFAULT 'draft',      -- draft | published | archived
    is_public INTEGER DEFAULT 0,      -- 是否公开 (0/1)
    view_count INTEGER DEFAULT 0,     -- 浏览次数
    like_count INTEGER DEFAULT 0,     -- 点赞次数
    cover_image TEXT,                 -- 封面图 URL
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE RESTRICT
);

-- Indexes for itineraries
CREATE INDEX IF NOT EXISTS idx_itineraries_user_id ON itineraries(user_id);
CREATE INDEX IF NOT EXISTS idx_itineraries_city_id ON itineraries(city_id);
CREATE INDEX IF NOT EXISTS idx_itineraries_status ON itineraries(status);
CREATE INDEX IF NOT EXISTS idx_itineraries_public ON itineraries(is_public);
CREATE INDEX IF NOT EXISTS idx_itineraries_dates ON itineraries(start_date, end_date);

-- ============================================
-- 5. Activities Table - 行程活动表
-- ============================================
CREATE TABLE IF NOT EXISTS activities (
    id TEXT PRIMARY KEY,              -- UUID
    itinerary_id TEXT NOT NULL,       -- 所属行程 ID
    day_number INTEGER NOT NULL,      -- 第几天 (1, 2, 3...)
    start_time TEXT,                  -- 开始时间 (HH:mm)
    end_time TEXT,                    -- 结束时间 (HH:mm)
    title TEXT NOT NULL,              -- 活动标题
    description TEXT,                 -- 活动描述
    location_name TEXT,               -- 地点名称
    location_lat REAL,                -- 地点纬度
    location_lng REAL,                -- 地点经度
    activity_type TEXT,               -- sightseeing | dining | shopping | transport | accommodation | entertainment
    cost REAL,                        -- 费用
    cost_type TEXT,                   -- estimated | actual
    booking_url TEXT,                 -- 预订链接
    notes TEXT,                       -- 备注
    image_url TEXT,                   -- 活动图片
    sort_order INTEGER DEFAULT 0,     -- 排序顺序
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    
    FOREIGN KEY (itinerary_id) REFERENCES itineraries(id) ON DELETE CASCADE
);

-- Indexes for activities
CREATE INDEX IF NOT EXISTS idx_activities_itinerary_id ON activities(itinerary_id);
CREATE INDEX IF NOT EXISTS idx_activities_day ON activities(itinerary_id, day_number, sort_order);

-- ============================================
-- 6. Heat Analytics Table - 热度分析表（可选）
-- ============================================
CREATE TABLE IF NOT EXISTS heat_analytics (
    id TEXT PRIMARY KEY,
    city_id TEXT NOT NULL,
    date TEXT NOT NULL,               -- YYYY-MM-DD
    view_count INTEGER DEFAULT 0,
    favorite_count INTEGER DEFAULT 0,
    share_count INTEGER DEFAULT 0,
    search_count INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL,
    
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    UNIQUE(city_id, date)
);

CREATE INDEX IF NOT EXISTS idx_heat_analytics_city_date ON heat_analytics(city_id, date);

-- ============================================
-- 7. Sessions Table - 用户会话表（用于 Token 管理）
-- ============================================
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    refresh_token_hash TEXT NOT NULL,
    device_info TEXT,                 -- 设备信息
    ip_address TEXT,                  -- IP 地址
    expires_at INTEGER NOT NULL,      -- 过期时间
    created_at INTEGER NOT NULL,
    revoked INTEGER DEFAULT 0,        -- 是否已撤销
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_refresh_token ON sessions(refresh_token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- ============================================
-- 8. Audit Log Table - 审计日志表（可选）
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    action TEXT NOT NULL,             -- CREATE | UPDATE | DELETE | LOGIN | LOGOUT
    resource_type TEXT NOT NULL,      -- users | cities | favorites | itineraries
    resource_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    details TEXT,                     -- JSON 格式的详细日志
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
