import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, GraduationCap, CheckCircle } from 'lucide-react';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Password-ku waa inuu ahaadaa ugu yaraan 6 xaraf');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Password-mid lamid ma aha');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsSuccess(true);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-tr from-[#02000B] via-[#02000B] to-[#02000B] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#31B057] blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#38C65B] blur-3xl"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl shadow-2xl shadow-black/30 z-10"
      >
        <div className="flex flex-col items-center gap-2 mb-4">
          <img
            src="/logo.png"
            alt="Zaid Bin Thabit Institute Logo"
            className="h-28 w-auto object-contain mb-2"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <div className="text-center">
            <h2 className="text-xl font-bold tracking-tight text-white">
              ZAID BIN THABIT INSTITUTE
            </h2>
            <p className="text-[10px] text-[#31B057] font-semibold uppercase tracking-wider">
              of sciences of quran and islamic studies
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-white font-sans">
            Cusboonayso Password
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            Samee password amniga leh oo akoonkaaga ah
          </p>
        </div>

        {isSuccess ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-[#38C65B]/20 bg-[#38C65B]/10 p-6 text-center text-sm text-[#38C65B]"
          >
            <CheckCircle className="mx-auto h-12 w-12 text-[#38C65B] mb-3" />
            <p className="font-semibold text-base mb-1">Password waa la cusboonay</p>
            <p className="text-gray-300">
              Password-kaaga waa la diiwaan galiyay. Hadda waxaad ku geli kartaa profile-kaaga adoo isticmaalaya furaha cusub.
            </p>
            <a
              href="/login"
              className="mt-6 inline-flex justify-center w-full rounded-lg bg-[#31B057] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#31B057]/20 transition hover:bg-[#279a48]"
            >
              Soo Gal
            </a>
          </motion.div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="rounded bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-400 text-center font-medium">
                {errorMsg}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Password Cusub
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full rounded-lg border border-white/10 bg-white/5 py-3 pl-10 pr-10 text-white placeholder-gray-500 transition focus:border-[#31B057] focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Xaqiiji Password
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="block w-full rounded-lg border border-white/10 bg-white/5 py-3 pl-10 pr-3 text-white placeholder-gray-500 transition focus:border-[#31B057] focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full justify-center rounded-lg bg-[#31B057] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#31B057]/20 transition hover:bg-[#279a48] hover:shadow-[#31B057]/30 focus:outline-none"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  'Cusboonayso Password'
                )}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ResetPassword;
