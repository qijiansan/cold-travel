import { LoginForm } from '../components/AuthForms';

interface LoginPageProps {
  onNavigate: (page: string) => void;
  onLoginSuccess: () => void;
}

export default function LoginPage({ onNavigate, onLoginSuccess }: LoginPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <LoginForm 
          onSwitchToRegister={() => onNavigate('register')} 
          onSuccess={onLoginSuccess}
        />
      </div>
    </div>
  );
}
