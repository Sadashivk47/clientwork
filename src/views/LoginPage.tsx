import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { sanitizeInput } from '../lib/sanitize';

interface LoginPageProps {
  onSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const { login, register, error, clearError, loading } = useAuth();
  
  // Mode state: 'login' or 'register'
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login Form States
  const [email, setEmail] = useState('admin@toollibrary.io');
  const [password, setPassword] = useState('password123');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  // Register / Account Request States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<'STAFF' | 'ADMIN'>('STAFF');
  const [regDepartment, setRegDepartment] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    const cleanEmail = sanitizeInput(email);
    if (!cleanEmail || !password) {
      setValidationError('Please fill in both email and password.');
      return;
    }

    try {
      await login(cleanEmail, password);
      onSuccess();
    } catch (err) {
      // Error handled in AuthContext
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    const cleanName = sanitizeInput(regName);
    const cleanEmail = sanitizeInput(regEmail);

    if (!cleanName) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setValidationError('Please enter a valid work email address.');
      return;
    }
    if (!regPassword || regPassword.length < 6) {
      setValidationError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    try {
      await register(cleanName, cleanEmail, regPassword, regRole);
      onSuccess();
    } catch (err) {
      // Error handled in AuthContext
    }
  };

  const handleDemoFill = (role: 'ADMIN' | 'STAFF') => {
    clearError();
    setValidationError(null);
    if (role === 'ADMIN') {
      setEmail('admin@toollibrary.io');
      setPassword('password123');
    } else {
      setEmail('staff@industrial-tools.com');
      setPassword('password123');
    }
  };

  const switchMode = (newMode: 'login' | 'register') => {
    clearError();
    setValidationError(null);
    setMode(newMode);
  };

  // Password Strength Checker
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: 'bg-outline-variant' };
    if (pass.length < 6) return { score: 1, label: 'Too short', color: 'bg-error' };
    if (pass.length < 8) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) return { score: 3, label: 'Strong', color: 'bg-emerald-600' };
    return { score: 2, label: 'Moderate', color: 'bg-blue-500' };
  };

  const strength = getPasswordStrength(regPassword);

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4 md:p-6 my-auto">
      <main className="w-full max-w-md my-auto animate-in fade-in duration-300">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="bg-primary text-on-primary w-12 h-12 rounded-2xl flex items-center justify-center mb-3 shadow-md">
            <span className="material-symbols-outlined text-[28px]">precision_manufacturing</span>
          </div>
          <h1 className="font-bold text-2xl md:text-3xl text-on-surface tracking-tight">Tool Lending Library</h1>
          <p className="text-xs md:text-sm font-medium text-secondary mt-1">
            {mode === 'login' ? 'Enterprise Equipment & Inventory Management' : 'Create & Set Up Your User Account'}
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex bg-surface-container-high p-1 rounded-xl mb-5 border border-outline-variant/60 shadow-xs">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-surface-bright text-on-surface shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-surface-bright text-on-surface shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Request Account
          </button>
        </div>

        {/* Demo Quick Fill Switcher (Only in Login Mode) */}
        {mode === 'login' && (
          <div className="mb-4 bg-surface-container-low p-2.5 rounded-xl border border-outline-variant flex items-center justify-between text-xs">
            <span className="font-semibold text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">key</span>
              Demo Credentials:
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleDemoFill('ADMIN')}
                className="px-2.5 py-1 bg-primary text-on-primary rounded-lg font-bold hover:bg-primary-container transition-colors shadow-xs text-[11px]"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('STAFF')}
                className="px-2.5 py-1 bg-surface-container-highest text-on-surface rounded-lg font-bold hover:bg-outline-variant transition-colors text-[11px]"
              >
                Staff
              </button>
            </div>
          </div>
        )}

        {/* Card Container */}
        <section className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 border border-outline-variant shadow-md">
          {mode === 'login' ? (
            /* ================= SIGN IN FORM ================= */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Email Field */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-on-surface-variant" htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-outline-variant bg-surface-bright text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                  required
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs font-semibold text-on-surface-variant">
                  <label htmlFor="password">Password</label>
                  <a
                    href="#"
                    className="text-primary hover:underline font-bold"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Password reset link sent to registered email address.');
                    }}
                  >
                    Forgot?
                  </a>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showLoginPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full h-11 pl-3.5 pr-10 rounded-xl border text-sm focus:outline-none transition-all ${
                      error || validationError
                        ? 'border-2 border-error bg-error-container/10'
                        : 'border-outline-variant bg-surface-bright focus:ring-2 focus:ring-primary'
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-1 rounded-lg transition-colors cursor-pointer"
                    title={showLoginPassword ? 'Hide password' : 'Show password'}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    <span className="material-symbols-outlined text-[20px] block">
                      {showLoginPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Error Message Display */}
              {(error || validationError) && (
                <div className="p-3 bg-error-container/20 border border-error/30 rounded-xl flex items-center gap-2 text-xs text-error font-semibold">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{error || validationError}</span>
                </div>
              )}

              {/* Remember Me */}
              <div className="flex items-center space-x-2 pt-1">
                <input
                  id="remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
                />
                <label htmlFor="remember" className="text-xs font-medium text-on-surface-variant cursor-pointer">
                  Remember this device
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-primary text-on-primary font-bold text-sm rounded-xl shadow-sm hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <span className="material-symbols-outlined text-[18px]">login</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* ================= REGISTER / ACCOUNT REQUEST FORM ================= */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="border-b border-surface-variant pb-3 mb-2">
                <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">person_add</span>
                  <span>New User Account Setup</span>
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Complete the form to request credentials and join the organization library.
                </p>
              </div>

              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-on-surface-variant" htmlFor="regName">
                  Full Name <span className="text-error">*</span>
                </label>
                <input
                  id="regName"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full h-10 px-3.5 rounded-xl border border-outline-variant bg-surface-bright text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              {/* Work Email */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-on-surface-variant" htmlFor="regEmail">
                  Work Email Address <span className="text-error">*</span>
                </label>
                <input
                  id="regEmail"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="alex@toollibrary.org"
                  className="w-full h-10 px-3.5 rounded-xl border border-outline-variant bg-surface-bright text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              {/* Role Picker */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-on-surface-variant">Account Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('STAFF')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      regRole === 'STAFF'
                        ? 'border-primary bg-primary-container/20 text-on-surface font-bold ring-1 ring-primary'
                        : 'border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">badge</span>
                      Staff User
                    </div>
                    <div className="text-[10px] text-secondary mt-0.5 font-normal">Checkout & Return Tools</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegRole('ADMIN')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      regRole === 'ADMIN'
                        ? 'border-primary bg-primary-container/20 text-on-surface font-bold ring-1 ring-primary'
                        : 'border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">admin_panel_settings</span>
                      Inventory Admin
                    </div>
                    <div className="text-[10px] text-secondary mt-0.5 font-normal">Full Catalog & Staff Mgmt</div>
                  </button>
                </div>
              </div>

              {/* Department */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-on-surface-variant" htmlFor="regDepartment">
                  Department / Facility (Optional)
                </label>
                <input
                  id="regDepartment"
                  type="text"
                  value={regDepartment}
                  onChange={(e) => setRegDepartment(e.target.value)}
                  placeholder="e.g. Field Operations & Maintenance"
                  className="w-full h-10 px-3.5 rounded-xl border border-outline-variant bg-surface-bright text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs font-semibold text-on-surface-variant">
                  <label htmlFor="regPassword">
                    Set Password <span className="text-error">*</span>
                  </label>
                  {strength.label && (
                    <span className="text-[11px] font-bold text-secondary">
                      Strength: <span className="text-on-surface font-semibold">{strength.label}</span>
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="regPassword"
                    type={showRegPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-outline-variant bg-surface-bright text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-1 rounded-lg transition-colors cursor-pointer"
                    title={showRegPassword ? 'Hide password' : 'Show password'}
                    aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                  >
                    <span className="material-symbols-outlined text-[20px] block">
                      {showRegPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {/* Strength Bar */}
                {regPassword && (
                  <div className="w-full h-1 bg-surface-container-high rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${(strength.score / 3) * 100}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-on-surface-variant" htmlFor="regConfirmPassword">
                  Confirm Password <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <input
                    id="regConfirmPassword"
                    type={showRegConfirmPassword ? 'text' : 'password'}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-outline-variant bg-surface-bright text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-1 rounded-lg transition-colors cursor-pointer"
                    title={showRegConfirmPassword ? 'Hide password' : 'Show password'}
                    aria-label={showRegConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    <span className="material-symbols-outlined text-[20px] block">
                      {showRegConfirmPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Error Display */}
              {(error || validationError) && (
                <div className="p-3 bg-error-container/20 border border-error/30 rounded-xl flex items-center gap-2 text-xs text-error font-semibold">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{error || validationError}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-primary text-on-primary font-bold text-sm rounded-xl shadow-sm hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                    <span>Registering Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account & Sign In</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* SSO Options in Login mode */}
          {mode === 'login' && (
            <div className="mt-5 pt-5 border-t border-surface-variant">
              <p className="text-center text-[10px] font-bold text-secondary mb-3 uppercase tracking-wider">
                Or continue with
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    login('admin@toollibrary.io', 'google');
                    onSuccess();
                  }}
                  className="flex items-center justify-center h-10 border border-outline-variant rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low transition-colors active:scale-95 cursor-pointer"
                >
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    ></path>
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    ></path>
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                      fill="#FBBC05"
                    ></path>
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    ></path>
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => {
                    login('admin@toollibrary.io', 'sso');
                    onSuccess();
                  }}
                  className="flex items-center justify-center h-10 border border-outline-variant rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low transition-colors active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined mr-2 text-[18px]">corporate_fare</span>
                  SSO
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Footer Link Switcher */}
        <footer className="mt-6 text-center space-y-3">
          <p className="text-xs text-on-surface-variant">
            {mode === 'login' ? (
              <>
                Need access to the tool library?{' '}
                <button
                  type="button"
                  className="text-primary font-bold hover:underline cursor-pointer"
                  onClick={() => switchMode('register')}
                >
                  Request an account
                </button>
              </>
            ) : (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  className="text-primary font-bold hover:underline cursor-pointer"
                  onClick={() => switchMode('login')}
                >
                  Sign in to your account
                </button>
              </>
            )}
          </p>
          <div className="flex justify-center gap-6 text-[11px] font-medium text-secondary">
            <a href="#" className="hover:text-on-surface transition-colors" onClick={(e) => e.preventDefault()}>
              Privacy Policy
            </a>
            <a href="#" className="hover:text-on-surface transition-colors" onClick={(e) => e.preventDefault()}>
              Terms of Service
            </a>
            <a href="#" className="hover:text-on-surface transition-colors" onClick={(e) => e.preventDefault()}>
              Help Center
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
};
