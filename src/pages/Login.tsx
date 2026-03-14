import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      login(response.data.user, response.data.token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to login. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      <div className="w-full max-w-[440px]">
        {/* Card Container */}
        <div className="bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {/* Header Section */}
          <div className="p-8 pb-4">
            <div className="flex flex-col items-center text-center space-y-4">
              {/* Logo Placeholder */}
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-3xl">inventory_2</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Inventory System</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Enter your credentials to access your dashboard</p>
              </div>
            </div>
          </div>
          {/* Login Form */}
          <div className="p-8 pt-4">
            <form className="space-y-5" onSubmit={handleLogin}>
              {error && (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-md text-sm text-center">
                  {error}
                </div>
              )}
              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="email">
                  Email
                </label>
                <input required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} className="flex h-10 w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" id="email" placeholder="name@company.com" type="email" />
              </div>
              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">
                    Password
                  </label>
                  <Link className="text-xs font-medium text-primary hover:underline underline-offset-4" to="/reset-otp">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} minLength={8} className="flex h-10 w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" id="password" placeholder="••••••••" type="password" />
                  <button className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" type="button">
                    <span className="material-symbols-outlined text-lg">visibility</span>
                  </button>
                </div>
              </div>
              {/* Login Button */}
              <button disabled={isLoading} type="submit" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-white hover:bg-primary/90 h-11 px-4 py-2 w-full">
                {isLoading ? 'Logging in...' : 'Login'}
              </button>
            </form>
            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200 dark:border-slate-800"></span>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-slate-900 px-2 text-slate-500">Or continue with</span>
              </div>
            </div>
            {/* SSO Placeholder */}
            <button type="button" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 h-11 px-4 py-2 w-full text-slate-900 dark:text-white">
              <span className="material-symbols-outlined mr-2 text-xl">google</span>
              Sign in with Google
            </button>
          </div>
          {/* Footer Section */}
          <div className="px-8 pb-8 pt-0">
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Don't have an account? 
              <Link className="font-semibold text-primary hover:underline underline-offset-4 ml-1" to="/signup">Create account</Link>
            </p>
          </div>
        </div>
        {/* System Status/Help (Optional) */}
        <div className="mt-8 flex justify-center space-x-6 text-xs text-slate-500 dark:text-slate-400">
          <a className="hover:text-slate-900 dark:hover:text-white transition-colors" href="#">Privacy Policy</a>
          <a className="hover:text-slate-900 dark:hover:text-white transition-colors" href="#">Terms of Service</a>
          <a className="hover:text-slate-900 dark:hover:text-white transition-colors" href="#">Help Center</a>
        </div>
      </div>
    </div>
  );
}
