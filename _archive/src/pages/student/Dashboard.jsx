import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { calculateGPAForSemester } from '../../services/gpaService';

const gradeColor = (grade) => {
  if (!grade) return 'bg-gray-100 text-gray-600';
  if (grade === 'A+' || grade === 'A') return 'bg-emerald-100 text-emerald-700';
  if (grade === 'B+' || grade === 'B') return 'bg-blue-100 text-blue-700';
  if (grade === 'C+' || grade === 'C') return 'bg-yellow-100 text-yellow-700';
  if (grade === 'D')                   return 'bg-orange-100 text-orange-700';
  return 'bg-red-100 text-red-700';
};

const StudentDashboard = () => {
  const [loading,     setLoading]     = useState(true);
  const [semList,     setSemList]     = useState([]);
  const [results,     setResults]     = useState([]);
  const [expandedSem, setExpandedSem] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const resRes = await apiClient.get('/student/results');
        if (resRes.data.success) {
          const data = resRes.data.data;
          setResults(data);
          const seen = new Set();
          const sems = [];
          data.forEach((r) => {
            const id = r.semester?._id;
            if (id && !seen.has(id)) { seen.add(id); sems.push(r.semester); }
          });
          setSemList(sems);
          if (sems.length > 0) setExpandedSem(sems[0]._id);
        }
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <div className="h-48 w-full max-w-2xl mx-auto animate-pulse rounded-2xl bg-gray-100" />;
  }

  const grouped = semList.map((sem) => {
    const rows = results.filter((r) => r.semester?._id === sem._id);
    return { sem, rows, gpa: calculateGPAForSemester(rows) };
  });

  return (
    <div className="flex justify-center">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 shadow-lg overflow-hidden"
      >
        {/* ── Results ── */}
        {grouped.length === 0 ? (
          <div className="px-8 py-12 text-center text-sm text-gray-400">
            Natiijada weli la daabicin
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {grouped.map(({ sem, rows, gpa }) => {
              const isOpen = expandedSem === sem._id;
              return (
                <div key={sem._id}>
                  {/* Semester header */}
                  <button
                    onClick={() => setExpandedSem(isOpen ? null : sem._id)}
                    className="flex w-full items-center justify-between px-8 py-4 hover:bg-gray-50 transition text-left"
                  >
                    <div>
                      <p className="font-bold text-gray-900">{sem.name}</p>
                      <p className="text-xs text-gray-400">{sem.academicYear} · {rows.length} courses</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-black text-gray-700">
                        SGPA {gpa?.sgpa?.toFixed(2) ?? '—'}
                      </span>
                      {isOpen
                        ? <ChevronUp className="h-4 w-4 text-gray-400" />
                        : <ChevronDown className="h-4 w-4 text-gray-400" />}
                    </div>
                  </button>

                  {/* Grade rows */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <table className="w-full text-sm bg-gray-50">
                          <thead>
                            <tr className="text-xs uppercase tracking-wider text-gray-400 border-b border-gray-200">
                              <th className="px-8 py-2 text-left font-semibold">Course</th>
                              <th className="px-4 py-2 text-center font-semibold">Marks</th>
                              <th className="px-4 py-2 text-center font-semibold">Grade</th>
                              <th className="px-8 py-2 text-right font-semibold">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {rows.map((res) => (
                              <tr key={res._id} className="hover:bg-white transition-colors">
                                <td className="px-8 py-3 text-gray-800">
                                  <span className="font-mono text-xs text-gray-400">{res.course?.code} </span>
                                  {res.course?.name}
                                </td>
                                <td className="px-4 py-3 text-center font-semibold text-gray-700">{res.marks}%</td>
                                <td className="px-4 py-3 text-center">
                                  <span className={`inline-block rounded px-2.5 py-0.5 text-xs font-bold ${gradeColor(res.grade)}`}>
                                    {res.grade}
                                  </span>
                                </td>
                                <td className={`px-8 py-3 text-right font-bold ${res.grade === 'F' ? 'text-red-500' : 'text-[#31B057]'}`}>
                                  {res.remark}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default StudentDashboard;
