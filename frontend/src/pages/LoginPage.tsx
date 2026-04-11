// ============================================================
// 登录页面 - 用户认证
// ============================================================

import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';

interface LoginPageProps {
  onNavigate?: (page: string) => void;
  onLoginSuccess?: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, onLoginSuccess }) => {
  const { login, loading, error } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!email.trim()) {
      setFormError('请输入邮箱');
      return;
    }

    if (!password) {
      setFormError('请输入密码');
      return;
    }

    try {
      await login({ email: email.trim(), password });
      onLoginSuccess?.();
      onNavigate?.('home');
    } catch (err) {
      setFormError('登录失败，请检查邮箱和密码');
    }
  };

  const handleQuickLogin = async (type: 'user' | 'admin') => {
    try {
      if (type === 'user') {
        await login({ email: 'user@example.com', password: 'password123' });
      } else {
        await login({ email: 'admin@example.com', password: 'admin123' });
      }
      onLoginSuccess?.();
      onNavigate?.('home');
    } catch (err) {
      setFormError('快速登录失败，后端服务可能未启动');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              🗺️
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              ColdTravel
            </h1>
          </div>
          <h2 className="text-xl font-semibold text-stone-800">欢迎回来</h2>
          <p className="text-stone-500 text-sm mt-1">登录你的账户继续旅程</p>
        </div>

        {/* 登录表单 */}
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 邮箱 */}
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1">
                邮箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="your@email.com"
                autoComplete="email"
                className="w-full px-4 py-3 border border-stone-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                disabled={loading}
              />
            </div>

            {/* 密码 */}
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1">
                密码
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow pr-12"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a9.028 9.028 0 015.858 5.908M3 12l18 0" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.543 7-4.477 0-8.268-2.943-9.543-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* 错误提示 */}
            {(formError || error) && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                ⚠️ {formError || error}
              </div>
            )}

            {/* 提交按钮 */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          {/* 分隔线 */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-stone-400">或快速体验</span>
            </div>
          </div>

          {/* 快速登录按钮 */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleQuickLogin('user')}
              disabled={loading}
              className="px-4 py-2.5 border border-stone-200 text-stone-600 font-medium rounded-xl hover:bg-stone-50 hover:border-stone-300 transition-all duration-200 text-sm disabled:opacity-50"
            >
              👤 用户登录
            </button>
            <button
              onClick={() => handleQuickLogin('admin')}
              disabled={loading}
              className="px-4 py-2.5 border border-stone-200 text-stone-600 font-medium rounded-xl hover:bg-stone-50 hover:border-stone-300 transition-all duration-200 text-sm disabled:opacity-50"
            >
              👑 管理员登录
            </button>
          </div>

          <p className="text-xs text-stone-400 text-center mt-4">
            快速登录仅用于演示，实际使用请注册账户
          </p>
        </div>

        {/* 返回链接 */}
        <div className="text-center mt-6">
          <button
            onClick={() => onNavigate?.('home')}
            className="inline-flex items-center gap-2 text-stone-500 hover:text-emerald-600 transition-colors text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回首页
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
