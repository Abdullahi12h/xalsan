import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, User, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import VoiceAssistant from '../../components/VoiceAssistant';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const result = await login(username, password);
    setIsSubmitting(false);

    if (result.success) {
      if (result.role === 'admin' || result.role === 'manager') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/student/result-card', { replace: true });
      }
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#02000B] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#004D00] blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#31B057] blur-3xl"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-6 rounded-2xl bg-white px-8 pt-0 pb-8 shadow-2xl shadow-black/40 z-10"
      >
        {/* Centered logo emblem and text titles */}
        <div className="flex flex-col items-center gap-2 pt-6">
          <img
            src="/logo.png"
            alt="Zaid Bin Thabit Institute Logo"
            className="h-28 w-auto object-contain mb-2"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <div className="text-center">
            <h2 className="text-xl font-bold tracking-tight text-gray-900">
              ZAID BIN THABIT INSTITUTE
            </h2>
            <p className="text-[10px] text-[#31B057] font-semibold uppercase tracking-wider">
              of sciences of quran and islamic studies
            </p>
            <p className="text-[11px] text-gray-500 mt-1.5 leading-normal" lang="ar">
              مَعْهَدُ زَيْدِ بْنِ ثَابِتٍ لِعُلُومِ الْقُرْآنِ وَالدِّرَاسَاتِ الْإِسْلَامِيَّةِ
            </p>
          </div>
        </div>

        <div className="text-center pt-3 pb-1">
          <p className="text-sm text-gray-600 font-medium">
            Please sign in to get access.
          </p>
        </div>

        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Khalad Xaqiijin</p>
              <p>{errorMsg}</p>
            </div>
          </motion.div>
        )}

        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black">
                Username
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-black">
                  <User className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  placeholder="Geli username-kaaga"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-3 text-black placeholder-gray-500 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-black">
                  Password
                </label>
                  <a
                    href="/forgot-password"
                    className="text-xs font-medium text-[#31B057] hover:text-[#279a48] transition"
                  >
                    Password ilowday?
                </a>
              </div>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-black">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Geli password-kaaga"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-10 text-black placeholder-gray-500 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-black hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting || !username.trim() || !password.trim()}
            className="group relative flex w-full justify-center rounded-lg bg-[#31B057] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#31B057]/20 transition hover:bg-[#279a48] hover:shadow-[#31B057]/30 focus:outline-none focus:ring-2 focus:ring-[#31B057] focus:ring-offset-2"
          >
            {isSubmitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              'Login'
            )}
          </button>

          <div className="text-center pt-2">
            <p className="text-xs text-black">
              Akoon ma lahadh?{' '}
              <Link to="/register" className="text-[#31B057] hover:text-[#279a48] font-semibold transition">
                Diiwaan geli
              </Link>
            </p>
          </div>
        </form>
      </motion.div>

      <VoiceAssistant />
    </div>
  );
};

export default Login;
