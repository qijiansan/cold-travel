import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { register as apiRegister } from '../api/auth';

// ============================================
// Login Form
// ============================================

interface LoginFormProps {
  onSwitchToRegister: () => void;
  onSuccess?: () => void;
}

export function LoginForm({ onSwitchToRegister, onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email.trim()) {
      setError('请输入邮箱');
      setLoading(false);
      return;
    }
    if (!password) {
      setError('请输入密码');
      setLoading(false);
      return;
    }

    try {
      await login({ email, password });
      onSuccess?.();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '登录失败，请检查邮箱和密码';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-stone-800">欢迎回来</h1>
        <p className="text-stone-500 mt-1 text-sm">登录你的冷门旅行账号</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">邮箱</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">密码</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="请输入密码"
          className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
        />
      </div>

      {error && (
        <div className="text-red-500 text-sm bg-red-50 rounded-lg px-4 py-2.5">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            登录中...
          </>
        ) : (
          '登录'
        )}
      </button>

      <p className="text-center text-sm text-stone-500">
        还没有账号？{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-emerald-600 hover:text-emerald-700 font-medium"
        >
          立即注册
        </button>
      </p>
    </form>
  );
}

// ============================================
// Register Form
// ============================================

interface RegisterFormProps {
  onSwitchToLogin: () => void;
  onSuccess?: () => void;
}

export function RegisterForm({ onSwitchToLogin, onSuccess }: RegisterFormProps) {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email.trim()) {
      setError('请输入邮箱');
      setLoading(false);
      return;
    }
    if (username.length < 3 || username.length > 20) {
      setError('用户名需要 3-20 个字符');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError('密码至少 6 个字符');
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setError('两次密码输入不一致');
      setLoading(false);
      return;
    }

    try {
      const result = await apiRegister({ email, username, password });
      localStorage.setItem('auth_tokens', JSON.stringify(result.tokens));
      localStorage.setItem('auth_user', JSON.stringify(result.user));
      onSuccess?.();
    } catch (err: any) {
      const msg = err?.message || '注册失败，请稍后重试';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-stone-800">创建账号</h1>
        <p className="text-stone-500 mt-1 text-sm">加入冷门旅行，发现独特目的地</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">邮箱</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">用户名</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="3-20个字符"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">密码</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="至少6个字符"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">确认密码</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="再次输入密码"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm"
        />
      </div>

      {error && (
        <div className="text-red-500 text-sm bg-red-50 rounded-lg px-4 py-2.5">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            注册中...
          </>
        ) : (
          '注册'
        )}
      </button>

      <p className="text-center text-sm text-stone-500">
        已有账号？{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-emerald-600 hover:text-emerald-700 font-medium"
        >
          立即登录
        </button>
      </p>
    </form>
  );
}
