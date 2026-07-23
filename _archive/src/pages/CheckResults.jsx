import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, GraduationCap, Award, FileText, CheckCircle, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import axios from 'axios';

const gradeColor = (grade) => {
  if (!grade) return 'bg-gray-100 text-gray-600';
  if (grade === 'A+' || grade === 'A') return 'bg-[#38C65B]/20 text-[#004D00]';
  if (grade === 'B+' || grade === 'B') return 'bg-[#31B057]/20 text-[#004D00]';
  if (grade === 'C+' || grade === 'C') return 'bg-yellow-100 text-yellow-700';
  if (grade === 'D+') return 'bg-orange-100 text-orange-700';
  if (grade === 'D') return 'bg-orange-100 text-orange-700';
  return 'bg-red-100 text-red-700';
};

const CheckResults = () => {
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [expandedSem, setExpandedSem] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!studentId.trim()) return;

    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await axios.get(`/api/verify-transcript/${studentId.trim()}`);
      if (res.data.success) {
        setData(res.data.data);
        if (res.data.data.semesters?.length > 0) {
          setExpandedSem(res.data.data.semesters[0].semester._id);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'ID Ardayga lama helin. Fadlan hubi oo mar kale isku day.');
    } finally {
      setLoading(false);
    }
  };

  if (data) {
    const { student, semesters, cgpa, totalCreditsEarned, academicStanding } = data;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-6">

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#004D00] via-[#31B057] to-[#38C65B] p-6 text-white shadow-xl"
          >
            <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/5" />
            <div className="absolute -right-4 -bottom-16 h-40 w-40 rounded-full bg-white/5" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#38C65B]">Arday</p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{student.fullName}</h2>
                <p className="mt-0.5 text-sm text-[#38C65B]">{student.studentId} · {student.program}</p>
              </div>

              <div className="flex flex-wrap gap-6">
                <div className="text-center">
                  <span className="block text-xs uppercase tracking-wide text-[#38C65B]">CGPA</span>
                  <span className="text-4xl font-black">{cgpa?.toFixed(2)}</span>
                  <span className="ml-1 text-lg font-semibold text-[#38C65B]">/ 4.0</span>
                </div>
                <div className="text-center">
                  <span className="block text-xs uppercase tracking-wide text-[#38C65B]">Shahaadooyin</span>
                  <span className="text-4xl font-black">{totalCreditsEarned}</span>
                </div>
                <div className="text-center">
                  <span className="block text-xs uppercase tracking-wide text-[#38C65B]">Heerka</span>
                  <span className="text-2xl font-black">{academicStanding}</span>
                </div>
              </div>
            </div>
          </motion.div>

          <button
            onClick={() => { setData(null); setStudentId(''); }}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition shadow-sm"
          >
            <Search className="h-4 w-4" /> Raadi Arday Kale
          </button>

          <div className="space-y-4">
            {semesters.map((semGroup, idx) => {
              const semId = semGroup.semester._id;
              const isOpen = expandedSem === semId;

              return (
                <motion.div
                  key={semId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.07 }}
                  className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
                >
                  <button
                    onClick={() => setExpandedSem(isOpen ? null : semId)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center gap-4">
                       <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#31B057]/10">
                        <Award className="h-5 w-5 text-[#31B057]" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{semGroup.semester.name}</p>
                        <p className="text-xs text-gray-400">{semGroup.semester.academicYear} · {semGroup.courses.length} courses</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="hidden sm:flex gap-6 text-right">
                        <div>
                          <span className="block text-xs text-gray-400 uppercase tracking-wide">SGPA</span>
                          <span className="text-lg font-black text-gray-900">{semGroup.sgpa?.toFixed(2) ?? '—'}</span>
                        </div>
                        <div>
                          <span className="block text-xs text-gray-400 uppercase tracking-wide">Shahaadooyin</span>
                          <span className="text-lg font-black text-gray-900">{semGroup.creditsEarned ?? 0}</span>
                        </div>
                      </div>
                      {isOpen ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className="overflow-x-auto border-t border-gray-100">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="bg-gray-50/60 text-xs uppercase tracking-wider text-gray-400">
                                <th className="px-6 py-3 font-semibold">Koodhka</th>
                                <th className="px-6 py-3 font-semibold">Course</th>
                                <th className="px-6 py-3 font-semibold text-center">Shahaadooyin</th>
                                <th className="px-6 py-3 font-semibold text-center">Dhibcaha</th>
                                <th className="px-6 py-3 font-semibold text-center">Heerka</th>
                                <th className="px-6 py-3 font-semibold text-center">GP</th>
                                <th className="px-6 py-3 font-semibold text-right">Xaaladda</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                              {semGroup.courses.map((c, i) => (
                                <tr key={i} className="text-gray-700 hover:bg-gray-50/40 transition-colors">
                                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-gray-900">{c.code}</td>
                                  <td className="px-6 py-3.5">{c.name}</td>
                                  <td className="px-6 py-3.5 text-center">{c.creditHours}</td>
                                  <td className="px-6 py-3.5 text-center font-semibold">{c.marks}%</td>
                                  <td className="px-6 py-3.5 text-center">
                                    <span className={`inline-block rounded px-2.5 py-0.5 text-xs font-bold ${gradeColor(c.grade)}`}>{c.grade}</span>
                                  </td>
                                  <td className="px-6 py-3.5 text-center">{c.gradePoint?.toFixed(2)}</td>
                                  <td className={`px-6 py-3.5 text-right font-bold text-sm ${c.grade === 'F' ? 'text-red-500' : 'text-[#31B057]'}`}>{c.remark}</td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr className="border-t border-gray-100 bg-[#31B057]/10 text-xs font-semibold text-gray-600">
                                <td colSpan={2} className="px-6 py-3">Koobiga Semester</td>
                                <td className="px-6 py-3 text-center">{semGroup.courses.reduce((s, c) => s + (c.creditHours || 0), 0)} wadarta</td>
                                <td className="px-6 py-3 text-center">—</td>
                                <td className="px-6 py-3 text-center">—</td>
                                <td className="px-6 py-3 text-center text-[#004D00] font-black">{semGroup.sgpa?.toFixed(2)}</td>
                                <td className="px-6 py-3 text-right text-[#004D00]">{semGroup.creditsEarned} shahaadooyin la helay</td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-tr from-[#02000B] via-[#02000B] to-[#004D00] px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#31B057] blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#38C65B] blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-2xl shadow-black/40 z-10"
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

        <div className="flex flex-col items-center justify-center text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
            Goobta Natiijooyinka Ardayda
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Geli ID Ardayga si aad u eegto natiijooyinkaada waxbarasho
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Lama Helin</p>
              <p>{error}</p>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSearch} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
              ID Ardayga
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <GraduationCap className="h-5 w-5" />
              </div>
              <input
                type="text"
                placeholder="tusaale. STU001"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] sm:text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !studentId.trim()}
            className="group relative flex w-full justify-center rounded-lg bg-[#31B057] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#31B057]/20 transition hover:bg-[#279a48] hover:shadow-[#31B057]/30 focus:outline-none focus:ring-2 focus:ring-[#31B057] focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Eeg Natiijooyinka
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default CheckResults;
