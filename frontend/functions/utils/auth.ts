// Cold Travel - JWT 认证工具
// 路径：functions/utils/auth.ts

import * as jose from 'jose';
import * as bcrypt from 'bcryptjs';
import type { JWTPayload, TokenPair } from '../types/index';

// ============================================
// 配置
// ============================================

const ACCESS_TOKEN_EXPIRY = 15 * 60; // 15 分钟（秒）
const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7 天（秒）

// ============================================
// 生成 Access Token
// ============================================

export async function generateAccessToken(
  userId: string,
  email: string,
  username: string,
  secret: string
): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);
  const jti = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  
  const token = await new jose.SignJWT({
    email,
    username,
    type: 'access',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt(now)
    .setExpirationTime(now + ACCESS_TOKEN_EXPIRY)
    .setJti(jti)
    .setIssuer('travel.3tree.top')
    .sign(secretKey);
  
  return token;
}

// ============================================
// 生成 Refresh Token
// ============================================

export async function generateRefreshToken(
  userId: string,
  secret: string
): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);
  const jti = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  
  const token = await new jose.SignJWT({
    type: 'refresh',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt(now)
    .setExpirationTime(now + REFRESH_TOKEN_EXPIRY)
    .setJti(jti)
    .setIssuer('travel.3tree.top')
    .sign(secretKey);
  
  return token;
}

// ============================================
// 验证 Token
// ============================================

export async function verifyToken(
  token: string,
  secret: string,
  expectedType?: 'access' | 'refresh'
): Promise<JWTPayload> {
  const secretKey = new TextEncoder().encode(secret);
  
  try {
    const { payload } = await jose.jwtVerify(token, secretKey, {
      issuer: 'travel.3tree.top',
    });
    
    const jwtPayload = payload as JWTPayload;
    
    // 验证 Token 类型
    if (expectedType && jwtPayload.type !== expectedType) {
      throw new Error(`Invalid token type. Expected ${expectedType}, got ${jwtPayload.type}`);
    }
    
    return jwtPayload;
  } catch (error) {
    if (error instanceof jose.JWTExpired) {
      throw new Error('Token 已过期');
    }
    if (error instanceof jose.JWTInvalid) {
      throw new Error('Token 无效');
    }
    throw error;
  }
}

// ============================================
// 密码哈希
// ============================================

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// ============================================
// 验证密码
// ============================================

export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ============================================
// 生成 Token 对
// ============================================

export async function generateTokenPair(
  userId: string,
  email: string,
  username: string,
  secret: string
): Promise<TokenPair> {
  const [accessToken, refreshToken] = await Promise.all([
    generateAccessToken(userId, email, username, secret),
    generateRefreshToken(userId, secret),
  ]);
  
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: ACCESS_TOKEN_EXPIRY,
    token_type: 'Bearer' as const,
  };
}
