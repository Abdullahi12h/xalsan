import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Search, Filter, BookOpen, RefreshCw, Award, ChevronDown, ChevronUp } from 'lucide-react';
import { calculateGPAForSemester } from '../../services/gpaService';
import { motion, AnimatePresence } from 'framer-motion';

// Grade colour helper
const gradeColor = (grade) => {
  if (!grade) return 'bg-gray-100 text-gray-600';
  if (grade === 'A+' || grade === 'A') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';
  if (grade === 'B+' || grade === 'B') return 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400';
  if (grade === 'C+' || grade === 'C') return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400';
  if (grade === 'D') return 'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400';
  return 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400';
};

const StudentResults = () => {
  const [results, setResults]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [semestersList, setSemestersList]   = useState([]);
  const [expandedSem, setExpandedSem]   = useState(null); // which semester is open

  const fetchResults = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/student/results');
      if (data.success) {
        setResults(data.data);

        // Build unique semester list
        const seen = new Set();
        const sems = [];
        data.data.forEach((r) => {
          const id = r.semester?._id;
          if (id && !seen.has(id)) { seen.add(id); sems.push(r.semester); }
        });
        setSemestersList(sems);
        // Auto-expand latest semester
        if (sems.length > 0) setExpandedSem(sems[0]._id);
      }
    } catch (err) {
      console.error('Failed to load results:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResults(); }, []);

  // Filtered results (for search/filter)
  const filteredResults = results.filter((res) => {
    const matchSearch =
      res.course?.code?.toLowerCase().includes(search.toLowerCase()) ||
      res.course?.name?.toLowerCase().includes(search.toLowerCase());
    const matchSem = semesterFilter === '' || res.semester?._id === semesterFilter;
    return matchSearch && matchSem;
  });

  // Group by semester for the accordion view
  const groupedBySemester = semestersList.map((sem) => ({
    semester: sem,
    rows: results.filter((r) => r.semester?._id === sem._id),
    gpa: calculateGPAForSemester(results.filter((r) => r.semester?._id === sem._id)),
  }));

  // ── Loading skeleton
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 w-full animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-800" />
        <div className="h-10 w-1/3 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="h-64 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* ── Page Header + Search/Filter ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Results</h1>
          <p className="text-xs text-gray-400 mt-1">Semester-wise breakdown of your grades and GPA.</p>
        </div>
        <button
          onClick={fetchResults}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 transition"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Search + filter bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by course code or name…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setSemesterFilter(''); }}
            className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm placeholder-gray-400 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-800 dark:bg-gray-950 dark:text-white"
          />
        </div>
        <div className="relative">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <select
            value={semesterFilter}
            onChange={(e) => { setSemesterFilter(e.target.value); setSearch(''); }}
            className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm text-gray-700 transition focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"
          >
            <option value="">All Semesters</option>
            {semestersList.map((sem) => (
              <option key={sem._id} value={sem._id}>{sem.name} ({sem.academicYear})</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── When searching/filtering: flat table ── */}
      {(search || semesterFilter) ? (
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
          {filteredResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <BookOpen className="h-12 w-12 text-gray-300 mb-3" />
              <p className="text-sm font-semibold text-gray-500">No matching results found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wider text-gray-400 dark:border-gray-800 dark:bg-gray-950/30">
                    <th className="px-6 py-4 font-semibold">Code</th>
                    <th className="px-6 py-4 font-semibold">Course Name</th>
                    <th className="px-6 py-4 font-semibold">Semester</th>
                    <th className="px-6 py-4 font-semibold text-center">Credits</th>
                    <th className="px-6 py-4 font-semibold text-center">Marks</th>
                    <th className="px-6 py-4 font-semibold text-center">Grade</th>
                    <th className="px-6 py-4 font-semibold text-center">GP</th>
                    <th className="px-6 py-4 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800/40">
                  {filteredResults.map((res) => (
                    <tr key={res._id} className="text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-semibold text-gray-900 dark:text-white">{res.course?.code}</td>
                      <td className="px-6 py-4">{res.course?.name}</td>
                      <td className="px-6 py-4 text-xs text-gray-400">{res.semester?.name} ({res.semester?.academicYear})</td>
                      <td className="px-6 py-4 text-center font-medium">{res.course?.creditHours}</td>
                      <td className="px-6 py-4 text-center font-semibold">{res.marks}%</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block rounded px-2.5 py-0.5 text-xs font-bold ${gradeColor(res.grade)}`}>{res.grade}</span>
                      </td>
                      <td className="px-6 py-4 text-center font-medium">{res.gradePoint?.toFixed(2)}</td>
                      <td className={`px-6 py-4 text-right font-bold ${res.grade === 'F' ? 'text-red-500' : 'text-emerald-500'}`}>{res.remark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* ── Accordion: one card per semester ── */
        <div className="space-y-4">
          {groupedBySemester.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-white p-16 dark:border-gray-800 dark:bg-gray-900">
              <BookOpen className="h-12 w-12 text-gray-300 mb-3" />
              <p className="text-sm font-semibold text-gray-500">No results published yet</p>
              <p className="text-xs text-gray-400 mt-1">Your grades will appear here once published by your institution.</p>
            </div>
          ) : (
            groupedBySemester.map(({ semester, rows, gpa }, idx) => {
              const isOpen = expandedSem === semester._id;
              return (
                <motion.div
                  key={semester._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.07 }}
                  className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden"
                >
                  {/* Semester Header — click to expand */}
                  <button
                    onClick={() => setExpandedSem(isOpen ? null : semester._id)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#31B057]/10 dark:bg-[#004D00]/30">
                        <Award className="h-5 w-5 text-[#31B057] dark:text-[#38C65B]" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">{semester.name}</p>
                        <p className="text-xs text-gray-400">{semester.academicYear} · {rows.length} courses</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      {/* Mini GPA stats */}
                      <div className="hidden sm:flex gap-6 text-right">
                        <div>
                          <span className="block text-xs text-gray-400 uppercase tracking-wide">SGPA</span>
                          <span className="text-lg font-black text-gray-900 dark:text-white">{gpa?.sgpa?.toFixed(2) ?? '—'}</span>
                        </div>
                        <div>
                          <span className="block text-xs text-gray-400 uppercase tracking-wide">Credits</span>
                          <span className="text-lg font-black text-gray-900 dark:text-white">{gpa?.creditsEarned ?? 0}</span>
                        </div>
                      </div>
                      {isOpen ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                    </div>
                  </button>

                  {/* Expandable rows */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className="overflow-x-auto border-t border-gray-100 dark:border-gray-800">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="bg-gray-50/60 text-xs uppercase tracking-wider text-gray-400 dark:bg-gray-950/20">
                                <th className="px-6 py-3 font-semibold">Code</th>
                                <th className="px-6 py-3 font-semibold">Course</th>
                                <th className="px-6 py-3 font-semibold text-center">Credits</th>
                                <th className="px-6 py-3 font-semibold text-center">Marks</th>
                                <th className="px-6 py-3 font-semibold text-center">Grade</th>
                                <th className="px-6 py-3 font-semibold text-center">GP</th>
                                <th className="px-6 py-3 font-semibold text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/30">
                              {rows.map((res) => (
                                <tr key={res._id} className="text-gray-700 dark:text-gray-300 hover:bg-gray-50/40 transition-colors">
                                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-gray-900 dark:text-white">{res.course?.code}</td>
                                  <td className="px-6 py-3.5">{res.course?.name}</td>
                                  <td className="px-6 py-3.5 text-center">{res.course?.creditHours}</td>
                                  <td className="px-6 py-3.5 text-center font-semibold">{res.marks}%</td>
                                  <td className="px-6 py-3.5 text-center">
                                    <span className={`inline-block rounded px-2.5 py-0.5 text-xs font-bold ${gradeColor(res.grade)}`}>{res.grade}</span>
                                  </td>
                                  <td className="px-6 py-3.5 text-center">{res.gradePoint?.toFixed(2)}</td>
                                  <td className={`px-6 py-3.5 text-right font-bold text-sm ${res.grade === 'F' ? 'text-red-500' : 'text-emerald-500'}`}>{res.remark}</td>
                                </tr>
                              ))}
                            </tbody>
                            {/* Semester footer */}
                            <tfoot>
                              <tr className="border-t border-gray-100 bg-[#31B057]/50 dark:border-gray-800 dark:bg-[#004D00]/10 text-xs font-semibold text-gray-600 dark:text-gray-300">
                                <td colSpan={2} className="px-6 py-3">Semester Summary</td>
                                <td className="px-6 py-3 text-center">{rows.reduce((s, r) => s + (r.course?.creditHours || 0), 0)} total</td>
                                <td className="px-6 py-3 text-center">—</td>
                                <td className="px-6 py-3 text-center">—</td>
                                <td className="px-6 py-3 text-center text-[#004D00] dark:text-[#38C65B] font-black">{gpa?.sgpa?.toFixed(2)}</td>
                                <td className="px-6 py-3 text-right text-[#004D00] dark:text-[#38C65B]">{gpa?.creditsEarned} credits earned</td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default StudentResults;
