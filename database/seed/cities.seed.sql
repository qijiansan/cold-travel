-- Cold Travel Platform - Cities Seed Data
-- 冷门旅行城市数据种子脚本
-- 执行：npx wrangler d1 execute cold-travel-db --file=database/seed/cities.seed.sql

-- ============================================
-- 亚洲 Asia
-- ============================================

-- 老挝 Laos
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_la_001', '琅勃拉邦', 'Luang Prabang', '老挝', '琅勃拉邦省', 19.8845, 102.1348, 'Asia/Vientiane', '老挝北部古城，联合国教科文组织世界遗产，融合佛教文化与法式殖民建筑。清晨布施仪式是独特体验。', '11 月 - 次年 2 月', '["历史","文化","佛教","古城","世界遗产"]', '/images/cities/luang-prabang.jpg', '["/images/cities/luang-prabang-1.jpg","/images/cities/luang-prabang-2.jpg","/images/cities/luang-prabang-3.jpg"]', 75, 1200, 340, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_la_002', '万荣', 'Vang Vieng', '老挝', '万象省', 18.9333, 102.4500, 'Asia/Vientiane', '喀斯特地貌环绕的山水小城，曾以派对闻名，如今转型为宁静的自然风光胜地。适合漂流、攀岩、热气球。', '11 月 - 次年 3 月', '["自然风光","户外","喀斯特","漂流"]', '/images/cities/vang-vieng.jpg', '["/images/cities/vang-vieng-1.jpg","/images/cities/vang-vieng-2.jpg"]', 62, 890, 210, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 缅甸 Myanmar
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_mm_001', '蒲甘', 'Bagan', '缅甸', '曼德勒省', 21.1717, 94.8586, 'Asia/Yangon', '亚洲最壮观的考古遗址之一，2000 多座佛塔散布在 42 平方公里的平原上。日出时分的热气球俯瞰是终身难忘的体验。', '11 月 - 次年 2 月', '["历史","佛教","考古","日出","热气球"]', '/images/cities/bagan.jpg', '["/images/cities/bagan-1.jpg","/images/cities/bagan-2.jpg","/images/cities/bagan-3.jpg"]', 82, 1560, 480, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_mm_002', '茵莱湖', 'Inle Lake', '缅甸', '掸邦', 20.5833, 96.9167, 'Asia/Yangon', '海拔 900 米的高原湖泊，独特的单脚划船渔夫和水上浮岛花园。湖上的浮岛村庄和五日集市充满生活气息。', '10 月 - 次年 3 月', '["湖泊","文化","水上生活","少数民族"]', '/images/cities/inle-lake.jpg', '["/images/cities/inle-lake-1.jpg","/images/cities/inle-lake-2.jpg"]', 68, 720, 195, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 格鲁吉亚 Georgia
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_ge_001', '第比利斯', 'Tbilisi', '格鲁吉亚', '第比利斯', 41.7151, 44.8271, 'Asia/Tbilisi', '高加索山脉脚下的古老城市，温泉之城。老城区的硫磺浴、彩色木屋和 Narikala 城堡构成独特天际线。葡萄酒发源地。', '5 月 -6 月，9 月 -10 月', '["历史","温泉","美食","葡萄酒","高加索"]', '/images/cities/tbilisi.jpg', '["/images/cities/tbilisi-1.jpg","/images/cities/tbilisi-2.jpg","/images/cities/tbilisi-3.jpg"]', 71, 1100, 320, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_ge_002', '卡兹别克', 'Kazbegi', '格鲁吉亚', '姆茨赫塔 - 姆蒂亚涅季', 42.6608, 44.5189, 'Asia/Tbilisi', '海拔 2170 米的山村，以 Gergeti 三一教堂为地标，背景是 5047 米的卡兹别克雪山。徒步爱好者的天堂。', '6 月 -9 月', '["雪山","徒步","教堂","高加索","自然风光"]', '/images/cities/kazbegi.jpg', '["/images/cities/kazbegi-1.jpg","/images/cities/kazbegi-2.jpg"]', 78, 1350, 410, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 乌兹别克斯坦 Uzbekistan
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_uz_001', '撒马尔罕', 'Samarkand', '乌兹别克斯坦', '撒马尔罕州', 39.6270, 66.9750, 'Asia/Samarkand', '丝绸之路最古老的城市之一，雷吉斯坦广场的三座经学院是伊斯兰建筑的巅峰之作。帖木儿帝国的首都。', '4 月 -5 月，9 月 -10 月', '["历史","丝绸之路","伊斯兰建筑","世界遗产"]', '/images/cities/samarkand.jpg', '["/images/cities/samarkand-1.jpg","/images/cities/samarkand-2.jpg","/images/cities/samarkand-3.jpg"]', 76, 980, 290, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_uz_002', '希瓦', 'Khiva', '乌兹别克斯坦', '花拉子模州', 41.3775, 60.3642, 'Asia/Samarkand', '中亚保存最完整的古城，整个伊钦·卡拉内城都是博物馆。蓝色穹顶和宣礼塔在沙漠中格外醒目。', '4 月 -5 月，9 月 -10 月', '["历史","古城","丝绸之路","沙漠"]', '/images/cities/khiva.jpg', '["/images/cities/khiva-1.jpg","/images/cities/khiva-2.jpg"]', 65, 650, 180, 0, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- ============================================
-- 欧洲 Europe
-- ============================================

-- 阿尔巴尼亚 Albania
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_al_001', '培拉特', 'Berat', '阿尔巴尼亚', '培拉特州', 40.0586, 19.9514, 'Europe/Tirane', '千窗之城，奥斯曼时期的白色房屋依山而建，窗户层层叠叠。城堡至今有人居住，是活的历史博物馆。', '5 月 -6 月，9 月 -10 月', '["历史","奥斯曼","世界遗产","古城"]', '/images/cities/berat.jpg', '["/images/cities/berat-1.jpg","/images/cities/berat-2.jpg"]', 58, 520, 145, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_al_002', '吉诺卡斯特', 'Gjirokastër', '阿尔巴尼亚', '吉诺卡斯特州', 40.0758, 20.1389, 'Europe/Tirane', '石头之城，整个城市由石头建造。恩维尔·霍查的出生地，保存完好的奥斯曼建筑。', '5 月 -6 月，9 月 -10 月', '["历史","奥斯曼","世界遗产","建筑"]', '/images/cities/gjirokaster.jpg', '["/images/cities/gjirokaster-1.jpg"]', 52, 410, 110, 0, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 波斯尼亚和黑塞哥维那 Bosnia and Herzegovina
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_ba_001', '莫斯塔尔', 'Mostar', '波斯尼亚和黑塞哥维那', '黑塞哥维那 - 内雷特瓦州', 43.3438, 17.8078, 'Europe/Sarajevo', '以老桥闻名，这座 16 世纪的奥斯曼石桥横跨内雷特瓦河，是东西方文化交汇的象征。老城充满土耳其风情。', '5 月 -6 月，9 月 -10 月', '["历史","桥梁","奥斯曼","世界遗产"]', '/images/cities/mostar.jpg', '["/images/cities/mostar-1.jpg","/images/cities/mostar-2.jpg"]', 69, 890, 260, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 罗马尼亚 Romania
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_ro_001', '锡吉什瓦拉', 'Sighișoara', '罗马尼亚', '穆列什县', 46.2197, 24.7904, 'Europe/Bucharest', '欧洲唯一有人居住的中世纪城堡，德古拉伯爵的出生地。彩色房屋和钟楼是标志性景观。', '5 月 -9 月', '["历史","中世纪","城堡","世界遗产"]', '/images/cities/sighisoara.jpg', '["/images/cities/sighisoara-1.jpg","/images/cities/sighisoara-2.jpg"]', 61, 680, 195, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 北马其顿 North Macedonia
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_mk_001', '奥赫里德', 'Ohrid', '北马其顿', '奥赫里德州', 41.1172, 20.8019, 'Europe/Skopje', '巴尔干明珠，欧洲最古老的湖泊之一。湖畔的古老教堂和拜占庭遗迹，水质清澈见底。', '5 月 -9 月', '["湖泊","历史","拜占庭","世界遗产","自然风光"]', '/images/cities/ohrid.jpg', '["/images/cities/ohrid-1.jpg","/images/cities/ohrid-2.jpg"]', 64, 750, 220, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- ============================================
-- 非洲 Africa
-- ============================================

-- 埃塞俄比亚 Ethiopia
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_et_001', '拉利贝拉', 'Lalibela', '埃塞俄比亚', '阿姆哈拉州', 12.0333, 39.0333, 'Africa/Addis_Ababa', '岩石凿成的教堂群，11 座中世纪教堂从整块岩石中雕刻而成，被称为新耶路撒冷。基督教朝圣地。', '10 月 - 次年 3 月', '["历史","宗教","世界遗产","基督教","建筑"]', '/images/cities/lalibela.jpg', '["/images/cities/lalibela-1.jpg","/images/cities/lalibela-2.jpg"]', 72, 580, 175, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 摩洛哥 Morocco
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_ma_001', '舍夫沙万', 'Chefchaouen', '摩洛哥', '丹吉尔 - 得土安区', 35.1689, -5.2636, 'Africa/Casablanca', '蓝色之城，整个老城的墙壁和台阶都被漆成各种蓝色。里夫山脉脚下，充满艺术气息。', '3 月 -5 月，9 月 -11 月', '["拍照","艺术","山城","蓝色"]', '/images/cities/chefchaouen.jpg', '["/images/cities/chefchaouen-1.jpg","/images/cities/chefchaouen-2.jpg","/images/cities/chefchaouen-3.jpg"]', 80, 1680, 520, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 纳米比亚 Namibia
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_na_001', '索苏斯弗雷', 'Sossusvlei', '纳米比亚', '哈达普区', -24.7333, 15.3000, 'Africa/Windhoek', '世界最高沙丘的所在地，红色沙丘与白色盐沼形成强烈对比。日出时分的沙丘光影是摄影师的天堂。', '5 月 -10 月', '["沙漠","摄影","自然风光","日出"]', '/images/cities/sossusvlei.jpg', '["/images/cities/sossusvlei-1.jpg","/images/cities/sossusvlei-2.jpg"]', 74, 920, 280, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- ============================================
-- 美洲 Americas
-- ============================================

-- 秘鲁 Peru
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_pe_001', '库斯科', 'Cusco', '秘鲁', '库斯科大区', -13.5319, -71.9675, 'America/Lima', '印加帝国的古都，海拔 3400 米。西班牙殖民建筑建在印加石墙之上，通往马丘比丘的门户。', '5 月 -9 月', '["历史","印加","世界遗产","殖民建筑","高山"]', '/images/cities/cusco.jpg', '["/images/cities/cusco-1.jpg","/images/cities/cusco-2.jpg"]', 77, 1420, 430, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_pe_002', '阿雷基帕', 'Arequipa', '秘鲁', '阿雷基帕大区', -16.4090, -71.5375, 'America/Lima', '白色之城，建筑由白色火山岩建造。科尔卡峡谷的观景点，可看到安第斯神鹰飞翔。', '5 月 -11 月', '["历史","殖民建筑","峡谷","火山"]', '/images/cities/arequipa.jpg', '["/images/cities/arequipa-1.jpg"]', 63, 560, 160, 0, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 危地马拉 Guatemala
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_gt_001', '安提瓜', 'Antigua Guatemala', '危地马拉', '萨卡特佩克斯省', 14.5611, -90.7339, 'America/Guatemala', '西班牙殖民时期的古都，被三座火山环绕。鹅卵石街道和巴洛克式建筑，复活节游行极为壮观。', '11 月 - 次年 4 月', '["历史","殖民","火山","世界遗产","节日"]', '/images/cities/antigua-gt.jpg', '["/images/cities/antigua-gt-1.jpg","/images/cities/antigua-gt-2.jpg"]', 70, 820, 245, 1, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 墨西哥 Mexico
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_mx_001', '圣米格尔德阿连德', 'San Miguel de Allende', '墨西哥', '瓜纳华托州', 20.9153, -100.7436, 'America/Mexico_City', '墨西哥最美丽的殖民城市，粉色砂岩建筑和艺术氛围吸引全球 expat。屋顶的教区教堂是地标。', '10 月 - 次年 4 月', '["历史","殖民","艺术","世界遗产"]', '/images/cities/san-miguel.jpg', '["/images/cities/san-miguel-1.jpg","/images/cities/san-miguel-2.jpg"]', 66, 710, 205, 0, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- ============================================
-- 大洋洲 Oceania
-- ============================================

-- 斐济 Fiji
INSERT OR REPLACE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES
('city_fj_001', '萨武萨武', 'Savusavu', '斐济', '瓦努阿岛', -16.7833, 179.3167, 'Pacific/Fiji', '斐济隐藏的宝石，温泉小镇。潜水、浮潜和温泉体验，游客相对较少，保持原始风貌。', '5 月 -10 月', '["海岛","温泉","潜水","原始"]', '/images/cities/savusavu.jpg', '["/images/cities/savusavu-1.jpg"]', 55, 380, 95, 0, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- ============================================
-- 更新城市统计信息（用于热度排行）
-- ============================================

-- 更新城市收藏计数（根据 favorites 表）
-- 实际使用时取消注释
-- UPDATE cities SET favorite_count = (
--     SELECT COUNT(*) FROM favorites WHERE favorites.city_id = cities.id
-- );

-- 更新城市热度分数（基于浏览量、收藏量、是否推荐）
-- 实际使用时取消注释
-- UPDATE cities SET heat_score = (
--     SELECT CAST(
--         (cities.view_count * 0.3 + cities.favorite_count * 0.5 + cities.is_featured * 20) AS INTEGER
--     )
-- ) WHERE heat_score = 0;
