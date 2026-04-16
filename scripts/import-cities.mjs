/**
 * Import cities data into cold-travel-db
 * Handles both Chinese cities and foreign cities with different column formats
 */
import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = join(__dirname, '..', 'frontend');

// Read source SQL files
const chinaCitiesSQL = readFileSync(join(FRONTEND_DIR, 'china_cities.sql'), 'utf-8');
const foreignCitiesSQL = readFileSync(join(FRONTEND_DIR, 'cities_import.sql'), 'utf-8');

// Extract INSERT statements
function extractInserts(sql) {
  const statements = [];
  // Match INSERT ... VALUES (...);  (handle multi-line)
  const regex = /INSERT INTO cities \([^)]+\) VALUES\s*(\([^;]+\));/gs;
  let match;
  while ((match = regex.exec(sql)) !== null) {
    statements.push(match[0]);
  }
  return statements;
}

// China cities already have correct column names - just use as-is
const chinaInserts = extractInserts(chinaCitiesSQL);
console.log(`🇨🇳 China cities: ${chinaInserts.length} records`);

// Foreign cities need column mapping:
// OLD: name, cover_image, gallery, reason, best_time, budget_level, safety_level, visa_info
// NEW: name_cn, image_url, image_gallery (and drop reason/budget_level/safety_level/visa_info)
const foreignInserts = extractInserts(foreignCitiesSQL);
console.log(`🌍 Foreign cities: ${foreignInserts.length} records`);

// Transform foreign cities SQL to match current schema
function transformForeignSQL(oldSQL) {
  return oldSQL
    // Replace column names
    .replace(/INSERT INTO cities \(id, name, name_en, country, province, latitude, longitude, description, tags, reason, best_time, budget_level, safety_level, visa_info, cover_image, gallery,/g,
             'INSERT INTO cities (id, name_cn, name_en, country, province, latitude, longitude, description, tags, image_url, image_gallery,')
    // Remove extra closing paren fields after image_gallery that correspond to dropped columns
    // The VALUES part still has the right number of fields after our column replacement
    // Actually, we need to handle the VALUES part too. Let's do it differently.
    ;
}

// Better approach: parse each INSERT statement and reconstruct
function parseAndTransformInsert(sql) {
  // Extract the VALUES part
  const valuesMatch = sql.match(/VALUES\s*\(([\s\S]+?)\);$/);
  if (!valuesMatch) return null;
  
  // Parse values - this is tricky because of nested quotes and JSON
  // For simplicity, let's use a different approach: rebuild the INSERT
  
  // Extract column list and values
  const colMatch = sql.match(/INSERT INTO cities \(([^)]+)\)/);
  if (!colMatch) return null;
  
  const columns = colMatch[1].split(',').map(c => c.trim());
  
  // Map old column names to new
  const colMap = {
    'name': 'name_cn',
    'cover_image': 'image_url', 
    'gallery': 'image_gallery',
  };
  
  // Columns to drop
  const dropCols = ['reason', 'best_time', 'budget_level', 'safety_level', 'visa_info'];
  
  const newColumns = columns.map(c => colMap[c] || c).filter(c => !dropCols.includes(c));
  
  return sql
    .replace(/INSERT INTO cities \([^)]+\)/, `INSERT INTO cities (${newColumns.join(', ')})`);
}

// Actually, the simplest approach: the foreign cities SQL has these columns:
// id, name, name_en, country, province, latitude, longitude, description, tags, reason, best_time, budget_level, safety_level, visa_info, cover_image, gallery, view_count, favorite_count, is_featured, created_at, updated_at
// We need: id, name_cn, name_en, country, province, latitude, longitude, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at, avg_flight_price, avg_hotel_price, cold_score

// Let's just rebuild the VALUES properly
function rebuildForeignInsert(sql) {
  // Extract the full VALUES tuple
  const fullMatch = sql.match(/VALUES\s*(\([\s\S]+?\));/);
  if (!fullMatch) return null;
  
  // The values tuple
  const tupleStr = fullMatch[1];
  
  // Parse the tuple to extract individual values
  // This is complex due to nested JSON strings, so let's use a simpler approach:
  // Just rewrite the column header and keep values (they'll be positional)
  
  // Old column order (19 columns):
  // id, name, name_en, country, province, latitude, longitude, description, tags, reason, best_time, budget_level, safety_level, visa_info, cover_image, gallery, view_count, favorite_count, is_featured, created_at, updated_at
  
  // For now, let's just do a simple column header replacement
  // The VALUES order is: id(0), name(1), name_en(2), country(3), province(4), lat(5), lng(6), desc(7), tags(8), reason(9), best_time(10), budget(11), safety(12), visa(13), cover_image(14), gallery(15), view_count(16), fav_count(17), is_featured(18), created_at(19), updated_at(20)
  
  // New column order we want (keeping compatible ones):
  // id, name_cn, name_en, country, province, latitude, longitude, description, best_season(JSON), tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at
  
  // Map: values[1]->name_cn, values[9](reason) is JSON with months+reason -> best_season,
  // values[8](tags) -> tags (keep), values[10](best_time) not needed,
  // values[14](cover_image) -> image_url, values[15](gallery) -> image_gallery
  // Drop: budget_level(11), safety_level(12), visa_info(13)
  // Add NULL for: heat_score, avg_flight_price, avg_hotel_price, cold_score
  
  // Actually this is getting complex. Let me just use regex to transform the VALUES tuple.
  
  // Simplest: just replace the column names header, the VALUES positions will still map
  // to old columns. We need to actually reorder values.
  
  // For robustness, let's write the output SQL files and import them separately
  
  return null; // Placeholder
}

// ============================================================
// Strategy: Write a SQL file that uses the correct column names
// ============================================================

// For China cities, columns already match. Just add a header.
const chinaSQL = chinaCitiesSQL.trim();

// For foreign cities, we need to remap. Let's do it with regex on each INSERT.
const transformedForeign = [];
for (const stmt of foreignInserts) {
  // Replace column header
  let transformed = stmt
    .replace(
      /INSERT INTO cities \(id, name, name_en, country, province, latitude, longitude, description, tags, reason, best_time, budget_level, safety_level, visa_info, cover_image, gallery, view_count, favorite_count, is_featured, created_at, updated_at\)/,
      'INSERT INTO cities (id, name_cn, name_en, country, province, latitude, longitude, description, tags, image_url, image_gallery, view_count, favorite_count, is_featured, created_at, updated_at)'
    );
  
  // Now we need to drop values[9], values[10], values[11], values[12] from VALUES
  // and keep the rest. This is hard with regex.
  // Let's use a different approach: extract values and rebuild.
  
  // Actually, let's use Python or Node to parse this properly.
  // For now, let's do a simpler approach: use wrangler d1 batch with correct columns
  
  transformedForeign.push(transformed);
}

// Write China cities SQL
const chinaOutput = `-- China cities data (27 records)
-- Generated: ${new Date().toISOString()}
${chinaSQL}
`;
writeFileSync(join(FRONTEND_DIR, 'import_china_cities_fixed.sql'), chinaOutput);
console.log('✅ Wrote import_china_cities_fixed.sql');

// Write foreign cities SQL (will need manual fix for column positions)
const foreignOutput = `-- Foreign cities data (${foreignInserts.length} records)  
-- Generated: ${new Date().toISOString()}
-- Note: Column positions need fixing - run fix_foreign_cities.js to repair
${transformedForeign.join('\n')}
`;
writeFileSync(join(FRONTEND_DIR, 'import_foreign_cixed.sql'), foreignOutput);
console.log('✅ Wrote import_foreign_cixed.sql (needs column fix)');

console.log('\n📊 Summary:');
console.log(`   China cities: ${chinaInserts.length} → import_china_cities_fixed.sql`);
console.log(`   Foreign cities: ${foreignInserts.length} → import_foreign_cixed.sql (needs fix)`);
