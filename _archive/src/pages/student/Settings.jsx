import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const passwordSchema = z.object({
  oldPassword: z.string().min(6, { message: 'Password hadda waa inuu ka koobnaadaa ugu yaraan 6 xaraf' }),
  newPassword: z.string().min(6, { message: 'Password cusub waa inuu ka koobnaadaa ugu yaraan 6 xaraf' }),
  confirmPassword: z.string().min(6, { message: 'Xaqiiji password waa inuu ka koobnaadaa ugu yaraan 6 xaraf' }),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: 'Password-yada cusub ma isku munaasibtaan',
  path: ['confirmPassword']
});

const StudentSettings = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(passwordSchema)
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const endpoint = user?.role === 'admin' ? '/admin/change-password' : '/student/change-password';
      const response = await apiClient.put(endpoint, {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword
      });

      if (response.data.success) {
        setSuccessMsg('Password-kaaga waa la bedelay si guul ah.');
        reset();
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Cusbooneysiinta password-ka waa fashilantay.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dejinta Amniga</h1>
        <p className="text-xs text-gray-400 mt-1">Maamul macluumaadka xaqiijinta akoonkaaga iyo password-yada.</p>
      </div>

      <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors">
        <h3 className="font-bold text-gray-950 dark:text-white mb-6">Bedel Password</h3>

        {successMsg && (
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-[#31B057]/20 bg-[#31B057]/10 p-4 text-sm text-[#38C65B]">
            <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Password Waa La Bedelay</p>
              <p>{successMsg}</p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Khatarta Amniga</p>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Password Hadda</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type="password"
                placeholder="••••••••"
                className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-850 dark:bg-gray-950 dark:text-white"
                {...register('oldPassword')}
              />
            </div>
            {errors.oldPassword && <p className="mt-1 text-xs text-red-400">{errors.oldPassword.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Password Cusub</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type="password"
                placeholder="••••••••"
                className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-850 dark:bg-gray-950 dark:text-white"
                {...register('newPassword')}
              />
            </div>
            {errors.newPassword && <p className="mt-1 text-xs text-red-400">{errors.newPassword.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Xaqiiji Password Cusub</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type="password"
                placeholder="••••••••"
                className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-850 dark:bg-gray-950 dark:text-white"
                {...register('confirmPassword')}
              />
            </div>
            {errors.confirmPassword && <p className="mt-1 text-xs text-red-400">{errors.confirmPassword.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#31B057] px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-[#279a48] disabled:opacity-50 transition"
          >
            {loading ? 'Waa La Bedelayaa...' : 'Cusbooneysii Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StudentSettings;
