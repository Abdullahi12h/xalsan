import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Printer, LogOut, Copy, Check, AlertTriangle, ShieldCheck, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const SystemLockScreen = ({ systemSettings, studentProfile = null }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [showSlipModal, setShowSlipModal] = useState(false);

  const lockMessage = systemSettings?.lockMessage || 'Fadlan iska bixi lacagta bisha kuna tuur lambarkaan *712*616913269*#';
  const paymentNumber = systemSettings?.paymentNumber || '*712*616913269*#';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(paymentNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[#02000B] px-4 py-8 overflow-hidden text-white font-sans">
      {/* Background Animated Glow Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-red-600/15 blur-[120px]"></div>
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-600/15 blur-[120px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-amber-500/5 blur-[150px]"></div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-slip-area, .printable-slip-area * {
            visibility: visible;
          }
          .printable-slip-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            color: #000 !important;
            background: #fff !important;
          }
        }
      `}</style>

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-red-500/20 bg-slate-950/80 p-6 sm:p-8 backdrop-blur-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] text-center space-y-6"
      >
        {/* Top Branding */}
        <div className="flex flex-col items-center gap-2">
          <img
            src="/logo.png"
            alt="Zaid Bin Thabit Institute Logo"
            className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_15px_rgba(49,176,87,0.3)]"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#38C65B]">
            Zaid Bin Thabit Institute
          </span>
        </div>

        {/* Lock Emblem with Pulsing Glow */}
        <div className="relative mx-auto flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping opacity-40"></div>
          <div className="relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-red-600/30 to-red-950/80 border border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.4)] text-red-400">
            <Lock className="h-9 w-9 sm:h-11 sm:w-11" />
          </div>
        </div>

        {/* Main Lock Heading */}
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-200 to-red-400">
            SYSTEM-KU WAA XIRAN YAHAY!
          </h2>
          <p className="text-[11px] font-bold uppercase tracking-widest text-red-400/90">
            Ogeysiiska Lacagbixinta Bisha (Monthly Lock Notice)
          </p>
        </div>

        {/* Notice Message Card */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/30 to-red-950/20 p-4 sm:p-5 text-xs sm:text-sm text-amber-200/90 leading-relaxed font-medium text-left shadow-inner">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <p>{lockMessage}</p>
          </div>
        </div>

        {/* Hero USSD Payment Box */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/40 bg-gradient-to-b from-emerald-950/80 to-green-950/90 p-4 sm:p-5 shadow-[0_0_30px_rgba(16,185,129,0.15)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              EVC Plus / Sahal USSD Code:
            </span>
            <button
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30 transition border border-emerald-500/30"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Nuuliyay (Copy)
                </>
              )}
            </button>
          </div>

          <div className="font-mono text-xl sm:text-2xl font-black tracking-widest text-yellow-300 bg-black/40 py-2.5 px-3 rounded-xl border border-emerald-500/30 select-all shadow-inner">
            {paymentNumber}
          </div>
        </div>

        {/* Manager Disclaimer */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
          <ShieldCheck className="h-4 w-4 text-[#38C65B]" />
          <span>Manager-ka kaliya ayaa awood u leh inuu furo ama maamulo system-ka.</span>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => setShowSlipModal(true)}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#31B057] to-[#279a48] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#31B057]/20 hover:shadow-[#31B057]/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Printer className="h-4 w-4" /> Daabac Slip-ka Ogeysiiska
          </button>
          <button
            onClick={handleLogout}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-xs sm:text-sm font-bold text-red-300 hover:bg-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <LogOut className="h-4 w-4" /> Ka Bax
          </button>
        </div>
      </motion.div>

      {/* Slip Modal */}
      <AnimatePresence>
        {showSlipModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl text-gray-900 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#31B057]" /> Slip-ka Ogeysiiska Lacagbixinta
                </h3>
                <button
                  onClick={() => setShowSlipModal(false)}
                  className="text-gray-400 hover:text-gray-600 font-bold text-lg"
                >
                  ✕
                </button>
              </div>

              {/* Printable Slip Content */}
              <div className="printable-slip-area border-2 border-dashed border-gray-300 p-6 rounded-xl bg-gray-50 text-gray-900 space-y-4">
                <div className="text-center border-b border-gray-300 pb-3">
                  <h2 className="text-xl font-black uppercase text-[#004D00]">OGEYSIISKA LACAGBIXINTA BISHA</h2>
                  <p className="text-xs text-gray-600">ZAID BIN THABIT INSTITUTE - PORTAL-KA MAAMULKA & ARDAYDA</p>
                </div>

                <div className="space-y-2 text-sm">
                  {studentProfile && (
                    <>
                      <div className="flex justify-between border-b border-gray-200 pb-1">
                        <span className="font-bold">Magaca Ardayga:</span>
                        <span>{studentProfile.fullName}</span>
                      </div>
                      <div className="flex justify-between border-b border-gray-200 pb-1">
                        <span className="font-bold">ID Number:</span>
                        <span className="font-mono">{studentProfile.studentId}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between border-b border-gray-200 pb-1">
                    <span className="font-bold">Taariikhda:</span>
                    <span>{new Date().toLocaleDateString('en-GB')}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-1">
                    <span className="font-bold">Xaaladda System-ka:</span>
                    <span className="font-bold text-red-600">XIRAN YAHAY (LOCKED)</span>
                  </div>
                </div>

                <div className="rounded-lg bg-green-950 p-4 text-center text-white space-y-2">
                  <p className="text-xs font-semibold text-green-300">FADLAN SI DEG-DEG AH U BIXI LACAGTA BISHA</p>
                  <div className="font-mono text-xl font-extrabold tracking-widest text-yellow-300">
                    {paymentNumber}
                  </div>
                  <p className="text-xs italic text-gray-300">{lockMessage}</p>
                </div>

                <div className="text-center text-[10px] text-gray-500 pt-2 border-t border-gray-200">
                  Mahadsanid. Fadlan slip-kan u muuji maamulka ka dib marka aad lacagta bixiso.
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => setShowSlipModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Xir
                </button>
                <button
                  onClick={handlePrintSlip}
                  className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#31B057] hover:bg-[#289647] rounded-lg shadow-sm"
                >
                  <Printer className="h-4 w-4" /> Daabac Slip-ka (Print)
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SystemLockScreen;
