import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, GraduationCap, ChevronLeft, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsSubmitted(true);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-tr from-[#02000B] via-slate-900 to-[#02000B] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#004D00] blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#31B057] blur-3xl"></div>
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
            Password Ilowday?
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            Soo gal email-kaaga si aad u hesho tilmaamaha soo kabidda
          </p>
        </div>

        {isSubmitted ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-[#38C65B]/20 bg-[#38C65B]/10 p-6 text-center text-sm text-[#38C65B]"
          >
            <CheckCircle className="mx-auto h-12 w-12 text-[#38C65B] mb-3" />
            <p className="font-semibold text-base mb-1">Hubi sanduuqaaga soo galida</p>
            <p className="text-gray-300">
              Waxaan kuu dirnay tilmaamaha soo kabidda password-kaaga <strong>{email}</strong>. Fadlan hubi sanduuqa spam-ka haddii aadan arkin dhakhso.
            </p>
            <a
              href="/login"
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#31B057] hover:text-[#38C65B] transition"
            >
              <ChevronLeft className="h-4 w-4" /> Ku Soo Noqo Galitaanka
            </a>
          </motion.div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Cinwaanka Email
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Mail className="h-5 w-5" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="student@portal.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full rounded-lg border border-white/10 bg-white/5 py-3 pl-10 pr-3 text-white placeholder-gray-500 transition focus:border-[#31B057] focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full justify-center rounded-lg bg-[#31B057] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#31B057]/20 transition hover:bg-[#279a48] hover:shadow-[#31B057]/30 focus:outline-none focus:ring-2 focus:ring-[#31B057] focus:ring-offset-2 focus:ring-offset-[#02000B] disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  'Dir Link-ka Soo-kabidda'
                )}
              </button>

              <a
                href="/login"
                className="flex items-center justify-center gap-2 text-xs font-semibold text-[#31B057] hover:text-[#38C65B] transition"
              >
                <ChevronLeft className="h-4 w-4" /> Ku Soo Noqo Isdiiwaangelinta
              </a>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
