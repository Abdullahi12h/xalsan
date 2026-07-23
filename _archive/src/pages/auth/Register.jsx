import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { GraduationCap, Mail, Lock, User, Phone, ShieldAlert, CheckCircle, UserPlus } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();

  const [adminData, setAdminData] = useState({
    fullName: '',
    email: '',
    username: '',
    phone: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAdminChange = (e) => {
    const { name, value } = e.target;
    setAdminData(prev => ({ ...prev, [name]: value }));
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!adminData.fullName || !adminData.email || !adminData.username || !adminData.password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }
    if (adminData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/register', {
        role: 'admin',
        ...adminData,
      });
      if (response.data.success) {
        setSuccessMsg(response.data.message || 'Registration successful!');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#02000B] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#31B057] blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#31B057] blur-3xl"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-2xl shadow-black/40 z-10"
      >
        <div className="flex flex-col items-center gap-2 mb-4">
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
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-black tracking-tight text-gray-900">
            Admin Registration
          </h2>
          <p className="mt-1.5 text-xs text-gray-500">
            Create an administrator account
          </p>
        </div>

        {errorMsg && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-600">
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
            <p>{errorMsg}</p>
          </motion.div>
        )}

        {successMsg && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-start gap-3 rounded-lg border border-[#38C65B]/30 bg-[#38C65B]/10 p-3.5 text-xs text-[#38C65B]">
            <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <p>{successMsg}</p>
          </motion.div>
        )}

        <form className="mt-5 space-y-4" onSubmit={handleAdminSubmit}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">Full Name</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <User className="h-5 w-5" />
              </div>
              <input type="text" name="fullName" placeholder="Dr. Sarah Connor" value={adminData.fullName} onChange={handleAdminChange} required
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">Email</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Mail className="h-5 w-5" />
              </div>
              <input type="email" name="email" placeholder="admin@portal.com" value={adminData.email} onChange={handleAdminChange} required
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">Username</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <User className="h-5 w-5" />
              </div>
              <input type="text" name="username" placeholder="Choose a username" value={adminData.username} onChange={handleAdminChange} required
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">Phone (Optional)</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Phone className="h-5 w-5" />
              </div>
              <input type="text" name="phone" placeholder="+1 (555) 0199" value={adminData.phone} onChange={handleAdminChange}
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">Password</label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Lock className="h-5 w-5" />
              </div>
              <input type="password" name="password" placeholder="Min 6 characters" value={adminData.password} onChange={handleAdminChange} required
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#31B057] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#31B057]/20 transition hover:bg-[#279a48] disabled:opacity-50"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                <UserPlus className="h-4 w-4" /> Register Admin
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-5 border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-500">
            Already registered?{' '}
            <Link to="/login" className="text-[#31B057] hover:text-[#279a48] font-semibold transition">
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
