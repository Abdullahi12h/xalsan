import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { motion } from 'framer-motion';
import { Award, Layers, CheckCircle, TrendingUp, Calendar, AlertCircle, RefreshCw, Milestone } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const StudentGPA = () => {
  const [loading, setLoading] = useState(true);
  const [cgpaData, setCgpaData] = useState(null);
  const [gpaHistory, setGpaHistory] = useState([]);
  const [error, setError] = useState('');

  const fetchGPAData = async () => {
    setLoading(true);
    setError('');
    try {
      const [cgpaRes, gpaRes] = await Promise.all([
        apiClient.get('/student/cgpa'),
        apiClient.get('/student/gpa')
      ]);

      if (cgpaRes.data.success) {
        setCgpaData(cgpaRes.data.data);
      }
      if (gpaRes.data.success) {
        // Sort history by semester chronological order
        setGpaHistory(gpaRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load GPA data:', err);
      setError('Failed to retrieve GPA records. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGPAData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-1/4 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
          ))}
        </div>
        <div className="h-96 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
      </div>
    );
  }

  // Setup line chart
  const lineChartData = {
    labels: gpaHistory.map(item => item.semesterName),
    datasets: [
      {
        label: 'Semester GPA (SGPA)',
        data: gpaHistory.map(item => item.sgpa),
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#0ea5e9',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#0ea5e9',
        pointRadius: 6,
        pointHoverRadius: 8,
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        padding: 12,
        backgroundColor: '#0f172a',
        titleFont: { size: 13, weight: 'bold' },
        bodyFont: { size: 12 },
        cornerRadius: 8,
        displayColors: false
      }
    },
    scales: {
      y: {
        min: 0,
        max: 4.0,
        ticks: {
          stepSize: 1.0,
          color: '#94a3b8'
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.1)'
        }
      },
      x: {
        ticks: {
          color: '#94a3b8'
        },
        grid: {
          display: false
        }
      }
    }
  };

  // Graduation credits calculations
  const totalRequired = 120;
  const creditsEarned = cgpaData?.creditsEarned || 0;
  const progressPercent = Math.min(100, Math.round((creditsEarned / totalRequired) * 100));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">GPA & Credit Standing</h1>
          <p className="text-xs text-gray-400 mt-1">Review your cumulative GPA trends, standing history, and progress towards graduation.</p>
        </div>
        <button
          onClick={fetchGPAData}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 transition"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Records
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* CGPA */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Cumulative GPA</span>
            <div className="rounded-lg bg-[#31B057]/10 p-2 text-[#31B057] dark:bg-[#004D00]/40">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-black text-gray-900 dark:text-white">
              {cgpaData?.cgpa?.toFixed(2) || '0.00'}
            </h3>
            <span className={`inline-flex items-center mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              cgpaData?.cgpa >= 3.0
                ? 'bg-emerald-500/10 text-emerald-500'
                : cgpaData?.cgpa >= 2.0
                ? 'bg-[#31B057]/10 text-[#31B057]'
                : 'bg-red-500/10 text-red-500'
            }`}>
              {cgpaData?.standing || 'N/A'} Standing
            </span>
          </div>
        </motion.div>

        {/* Credits Earned */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Credits Earned</span>
            <div className="rounded-lg bg-[#31B057]/10 p-2 text-[#31B057]">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-black text-gray-900 dark:text-white">
              {cgpaData?.creditsEarned || 0}
            </h3>
            <span className="text-xs text-gray-400 mt-1 block">
              Required for graduation: {totalRequired}
            </span>
          </div>
        </motion.div>

        {/* Remaining Credits */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Remaining Credits</span>
            <div className="rounded-lg bg-[#004D00]/10 p-2 text-[#004D00]">
              <Milestone className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-black text-gray-900 dark:text-white">
              {cgpaData?.remainingCredits || 0}
            </h3>
            <span className="text-xs text-gray-400 mt-1 block">
              Remaining course load requirements
            </span>
          </div>
        </motion.div>

        {/* Failed Credits */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Failed Credits</span>
            <div className="rounded-lg bg-red-50 p-2 text-red-500 dark:bg-red-950/40">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-black text-gray-900 dark:text-white">
              {cgpaData?.failedCredits || 0}
            </h3>
            <span className="text-xs text-gray-400 mt-1 block">
              Repeated/Failed courses needed
            </span>
          </div>
        </motion.div>
      </div>

      {/* Charts & Graduation Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Line Chart */}
        <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2 transition-all">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="h-5 w-5 text-[#31B057]" />
            <h3 className="font-bold text-gray-950 dark:text-white">GPA Trend Analysis</h3>
          </div>
          <div className="h-80">
            {gpaHistory.length > 0 ? (
              <Line data={lineChartData} options={lineChartOptions} />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-gray-400">
                No GPA history found. Complete a semester to visualize.
              </div>
            )}
          </div>
        </div>

        {/* Graduation Progress Indicator */}
        <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Layers className="h-5 w-5 text-[#004D00]" />
              <h3 className="font-bold text-gray-950 dark:text-white">Degree Completion</h3>
            </div>
            
            <div className="flex flex-col items-center justify-center py-6">
              {/* Progress Circular visual or percentage */}
              <div className="relative flex items-center justify-center">
                <svg className="h-36 w-36 transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke="rgba(243, 244, 246, 0.1)"
                    strokeWidth="10"
                    fill="transparent"
                    className="stroke-gray-100 dark:stroke-gray-800"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke="#4f46e5"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={2 * Math.PI * 60 * (1 - progressPercent / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">{progressPercent}%</span>
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Completed</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 dark:border-gray-800 mt-4">
            <div className="flex justify-between text-xs font-semibold text-gray-400 mb-1.5">
              <span>Progress Status</span>
              <span className="text-[#31B057]">{creditsEarned} / {totalRequired} Credits</span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
              <div className="bg-[#31B057] h-2 rounded-full transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Semester Wise breakdown Table */}
      <div className="rounded-xl border border-gray-150 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <Calendar className="h-5 w-5 text-[#38C65B]" />
          <h3 className="font-bold text-gray-950 dark:text-white">Semester-wise Record History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50 text-xs font-bold uppercase tracking-wider text-gray-400 dark:border-gray-800 dark:bg-gray-950/20">
                <th className="px-6 py-4">Semester</th>
                <th className="px-6 py-4 text-center">Semester GPA (SGPA)</th>
                <th className="px-6 py-4 text-center">Credits Registered</th>
                <th className="px-6 py-4 text-center">Credits Earned</th>
                <th className="px-6 py-4 text-center">Academic Year</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {gpaHistory.length > 0 ? (
                gpaHistory.map((row, index) => (
                  <tr key={index} className="text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4.5 font-bold text-gray-950 dark:text-white">{row.semesterName}</td>
                    <td className="px-6 py-4.5 text-center font-black text-[#31B057] dark:text-[#38C65B]">
                      {row.sgpa?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4.5 text-center font-semibold">{row.totalCredits}</td>
                    <td className="px-6 py-4.5 text-center font-semibold text-emerald-500">{row.creditsEarned}</td>
                    <td className="px-6 py-4.5 text-center text-gray-400 text-xs font-medium">{row.academicYear || '2025-2026'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-400">
                    No semester history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentGPA;
