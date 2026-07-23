import React, { useState, useEffect, useRef } from 'react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  Lock,
  Unlock,
  AlertTriangle,
  Printer,
  Save,
  CheckCircle2,
  PhoneCall,
  DollarSign,
  Calendar,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';

const SystemLock = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockMessage, setLockMessage] = useState(
    'Fadlan iska bixi lacagta bisha kuna tuur lambarkaan *712*616913269*#'
  );
  const [paymentNumber, setPaymentNumber] = useState('*712*616913269*#');
  
  const [students, setStudents] = useState([]);
  const [selectedStudentForSlip, setSelectedStudentForSlip] = useState(null);
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [alert, setAlert] = useState({ type: '', text: '' });

  const slipPrintRef = useRef();

  const fetchSystemStatus = async () => {
    try {
      setLoading(true);
      const [sysRes, stRes] = await Promise.all([
        apiClient.get('/system/status'),
        apiClient.get('/payments/summary')
      ]);

      if (sysRes.data.success) {
        setIsLocked(sysRes.data.data.isSystemLocked);
        setLockMessage(sysRes.data.data.lockMessage);
        setPaymentNumber(sysRes.data.data.paymentNumber);
      }

      if (stRes.data.success) {
        setStudents(stRes.data.data.students);
      }
    } catch (err) {
      console.error('Error fetching system status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemStatus();
  }, []);

  const handleToggleLock = async (newLockState) => {
    try {
      setSaving(true);
      const res = await apiClient.post('/system/toggle-lock', {
        isSystemLocked: newLockState,
        lockMessage,
        paymentNumber
      });

      if (res.data.success) {
        setIsLocked(res.data.data.isSystemLocked);
        setAlert({
          type: 'success',
          text: newLockState
            ? 'System-ka waa la xirey bisha dhamaatideeda darteed!'
            : 'System-ka si guul leh ayaa loo furay!'
        });
        setTimeout(() => setAlert({ type: '', text: '' }), 4000);
      }
    } catch (err) {
      setAlert({
        type: 'error',
        text: err.response?.data?.message || 'Khalad ayaa dhacay marka system-ka la xirayay'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMessage = async () => {
    try {
      setSaving(true);
      const res = await apiClient.post('/system/toggle-lock', {
        isSystemLocked: isLocked,
        lockMessage,
        paymentNumber
      });

      if (res.data.success) {
        setAlert({ type: 'success', text: 'Farriinta iyo lambarka lacagbixinta waa la kaydiyay!' });
        setTimeout(() => setAlert({ type: '', text: '' }), 4000);
      }
    } catch (err) {
      setAlert({ type: 'error', text: 'Khalad ayaa dhacay marka farriinta la kaydinayay' });
    } finally {
      setSaving(false);
    }
  };

  const openSlipModal = (student) => {
    setSelectedStudentForSlip(student);
    setShowSlipModal(true);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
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
          }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-4 dark:border-gray-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Lock className="h-7 w-7 text-red-600" />
              Xirista System-ka Bisha & Slip-ka Daabacaadda
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-extrabold text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-300 dark:border-purple-800">
              <ShieldCheck className="h-4 w-4 text-purple-600" />
              MANAGER ONLY
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Qaybtaan waxaa awood u leh Manager-ka kaliya si uu u xiro ama u furo system-ka dhamaadka bisha.
          </p>
        </div>
      </div>

      {alert.text && (
        <div
          className={`rounded-xl p-4 text-sm font-medium ${
            alert.type === 'success'
              ? 'bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300'
              : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
          }`}
        >
          {alert.text}
        </div>
      )}

      {/* Status & Toggle Main Card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold ${
                  isLocked
                    ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                    : 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
                }`}
              >
                {isLocked ? (
                  <>
                    <Lock className="h-4 w-4" /> SYSTEM-KU WAA XIRAN YAHAY (LOCKED)
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" /> SYSTEM-KU WAA FURAN YAHAY (ACTIVE)
                  </>
                )}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Marka system-ka la xiro, dhammaan ardayda waxaa u soo baxaya farriinta amarka lacagbixinta bisha.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isLocked ? (
              <button
                onClick={() => handleToggleLock(false)}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-700 shadow-md transition-all disabled:opacity-50"
              >
                <Unlock className="h-5 w-5" />
                FUR SYSTEM-KA (UNLOCK)
              </button>
            ) : (
              <button
                onClick={() => handleToggleLock(true)}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700 shadow-md transition-all disabled:opacity-50"
              >
                <Lock className="h-5 w-5" />
                XIR SYSTEM-KA BISHA (LOCK)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lock Message & Payment Code Config */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-[#31B057]" />
            Qoraalka Farriinta & USSD Code-ka
          </h2>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Lambarka USSD / EVC Plus Code:
            </label>
            <input
              type="text"
              value={paymentNumber}
              onChange={(e) => setPaymentNumber(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-2.5 font-mono text-sm font-bold text-green-700 focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-green-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Farriinta Xiritaanka (Lock Display Message):
            </label>
            <textarea
              rows="4"
              value={lockMessage}
              onChange={(e) => setLockMessage(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <button
            onClick={handleSaveMessage}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2 text-sm font-semibold text-white hover:bg-[#289647]"
          >
            <Save className="h-4 w-4" />
            Kaydi Farriinta
          </button>
        </div>

        {/* Live Preview Card */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 shadow-sm dark:border-amber-900/40 dark:bg-gray-900 space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Muujinta Ardayda U Muuqata (Student View Preview)
          </h2>

          <div className="rounded-xl border border-amber-300 bg-white p-6 shadow-md dark:border-amber-800 dark:bg-gray-950 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
              <Lock className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-extrabold text-red-600 dark:text-red-400">
              BISHA WAAYEE ISKA BIXI LACAGTA!
            </h3>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 bg-amber-50 dark:bg-amber-950/60 p-3 rounded-lg border border-amber-200 dark:border-amber-800">
              {lockMessage}
            </p>
            <div className="rounded-lg bg-green-900 p-4 text-white font-mono text-lg font-black tracking-wider">
              {paymentNumber}
            </div>
          </div>
        </div>
      </div>

      {/* Printable Monthly Payment Slips Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-100 px-6 py-4 dark:border-gray-800 flex justify-between items-center">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Daabacaadda Slip-ka Bisha (Monthly Payment Notice Slips)</h2>
            <p className="text-xs text-gray-500">Dooro ardayga aad u daabacayso slip-ka ogeysiiska lacagta bisha</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Ardayga</th>
                <th className="px-6 py-3">ID / Reg No</th>
                <th className="px-6 py-3 text-right">Lacagta Guud</th>
                <th className="px-6 py-3 text-right">Bixiyay</th>
                <th className="px-6 py-3 text-right">Harsaga</th>
                <th className="px-6 py-3 text-center">Daabac Slip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {students.map((s) => {
                const bal = s.balance !== undefined ? s.balance : Math.max(0, (s.tuitionFee || 0) - (s.paidAmount || 0));
                return (
                  <tr key={s._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40">
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{s.fullName}</td>
                    <td className="px-6 py-4 text-xs font-mono text-gray-500">{s.studentId}</td>
                    <td className="px-6 py-4 text-right">${s.tuitionFee || 0}</td>
                    <td className="px-6 py-4 text-right text-green-600 font-semibold">${s.paidAmount || 0}</td>
                    <td className="px-6 py-4 text-right text-red-600 font-extrabold">${bal}</td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => openSlipModal(s)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black transition-all dark:bg-gray-800 dark:hover:bg-gray-700"
                      >
                        <Printer className="h-3.5 w-3.5 text-[#31B057]" /> Daabac Slip-ka
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slip Modal & Printable Document */}
      {showSlipModal && selectedStudentForSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#31B057]" /> Slip-ka Ogeysiiska Lacagbixinta
              </h3>
              <button
                onClick={() => setShowSlipModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Printable Area */}
            <div className="printable-slip-area border-2 border-dashed border-gray-300 p-6 rounded-xl bg-gray-50 text-gray-900 space-y-4">
              <div className="text-center border-b border-gray-300 pb-3">
                <h2 className="text-xl font-black uppercase text-[#004D00]">OGEYSIISKA LACAGBIXINTA BISHA</h2>
                <p className="text-xs text-gray-600">JAMHUURIYADDA SOOMAALIYA - PORTAL-KA ARDAYDA</p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-gray-200 pb-1">
                  <span className="font-bold">Magaca Ardayga:</span>
                  <span>{selectedStudentForSlip.fullName}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-1">
                  <span className="font-bold">ID Number:</span>
                  <span className="font-mono">{selectedStudentForSlip.studentId}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-1">
                  <span className="font-bold">Taariikhda:</span>
                  <span>{new Date().toLocaleDateString('en-GB')}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-1">
                  <span className="font-bold">Lacagta Guud ee Bisha:</span>
                  <span>${selectedStudentForSlip.tuitionFee || 0}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-1 text-red-700 font-bold text-base">
                  <span>Harsaga Ku Harsan:</span>
                  <span>
                    $
                    {selectedStudentForSlip.balance !== undefined
                      ? selectedStudentForSlip.balance
                      : Math.max(0, (selectedStudentForSlip.tuitionFee || 0) - (selectedStudentForSlip.paidAmount || 0))}
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-green-950 p-4 text-center text-white space-y-2">
                <p className="text-xs font-semibold text-green-300">FADLAN SI DEG-DEG AH U BIXI LACAGTA BISHA</p>
                <div className="font-mono text-lg font-extrabold tracking-widest text-yellow-300">
                  {paymentNumber}
                </div>
                <p className="text-xs italic text-gray-300">{lockMessage}</p>
              </div>

              <div className="text-center text-[10px] text-gray-500 pt-2 border-t border-gray-200">
                Mahadsanid. Fadlan slip-kan u muuji maamulka ka dib marka aad lacagta bixiso.
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowSlipModal(false)}
                className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Xir
              </button>
              <button
                onClick={handlePrintSlip}
                className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white bg-[#31B057] hover:bg-[#289647] rounded-lg shadow-sm"
              >
                <Printer className="h-4 w-4" /> Daabac Slip-ka (Print)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemLock;
