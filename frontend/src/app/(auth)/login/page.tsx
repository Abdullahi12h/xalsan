"use client";

import React, { useState } from 'react';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { GraduationCap, Lock, Mail, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data);
      toast.success('Successfully signed in!');

      if (res.data.user.role === 'SUPER_ADMIN') {
        router.push('/super-admin/dashboard');
      } else if (res.data.user.role === 'ADMIN') {
        router.push('/dashboard');
      } else {
        router.push('/workspace');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (role: 'super' | 'admin' | 'user') => {
    if (role === 'super') {
      setEmail('superadmin@educloud.com');
      setPassword('SuperAdmin123!');
    } else if (role === 'admin') {
      setEmail('admin@bareefad.com');
      setPassword('Admin123!');
    } else {
      setEmail('user@bareefad.com');
      setPassword('User123!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-4 relative overflow-hidden">
      {/* Background Glow Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white/10 dark:bg-slate-900/60 backdrop-blur-xl border border-white/20 dark:border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white mb-4 shadow-lg shadow-blue-500/30">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome to EduCloud</h1>
          <p className="text-sm text-slate-300 mt-1">Multi-Tenant Education Management System</p>
        </div>

        {/* Quick Demo Acccess Tokens */}
        <div className="mb-6 bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-slate-300">
          <div className="flex items-center gap-1.5 font-medium text-blue-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Quick Demo Fill:
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setDemoCredentials('super')}
              className="px-2 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-center transition font-mono text-[11px]"
            >
              Super Admin
            </button>
            <button
              onClick={() => setDemoCredentials('admin')}
              className="px-2 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-center transition font-mono text-[11px]"
            >
              School Admin
            </button>
            <button
              onClick={() => setDemoCredentials('user')}
              className="px-2 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-center transition font-mono text-[11px]"
            >
              Staff User
            </button>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@school.com"
                className="w-full bg-slate-900/50 border border-slate-700/60 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900/50 border border-slate-700/60 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-blue-600/30 transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2 mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-400">
          EduCloud Multi-Tenant SaaS Platform &copy; 2026
        </div>
      </div>
    </div>
  );
}
