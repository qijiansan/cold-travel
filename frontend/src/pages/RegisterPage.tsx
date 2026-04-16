import { RegisterForm } from '../components/AuthForms';

interface RegisterPageProps {
  onNavigate: (page: string) => void;
  onRegisterSuccess: () => void;
}

export default function RegisterPage({ onNavigate, onRegisterSuccess }: RegisterPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <RegisterForm 
          onSwitchToLogin={() => onNavigate('login')} 
          onSuccess={onRegisterSuccess}
        />
      </div>
    </div>
  );
}
