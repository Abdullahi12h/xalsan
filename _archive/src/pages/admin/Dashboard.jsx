import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { motion } from 'framer-motion';
import {
  Users,
  Award,
  BookOpen,
  FolderKanban,
  Compass,
  Calendar,
  ShieldAlert,
  Plus,
  Send,
  Upload
} from 'lucide-react';
import { Bar, Doughnut, Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const { data } = await apiClient.get('/admin/dashboard');
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-1/4 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
          <div className="h-72 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500 dark:text-gray-400 text-sm">Xogta ma soo dhicin. Mar kale isku day.</p>
        <button onClick={fetchStats} className="mt-4 px-4 py-2 bg-[#31B057] text-white rounded-lg text-sm hover:bg-[#279a48]">Ku celceli</button>
      </div>
    );
  }

  const { cards, charts, recentLogs } = stats;

  const gpaDistData = {
    labels: charts.gpaDistribution.map(g => g._id || 'N/A'),
    datasets: [
      {
        label: 'Tirada Ardayda',
        data: charts.gpaDistribution.map(g => g.count),
        backgroundColor: 'rgba(49, 176, 87, 0.7)',
        borderColor: '#31B057',
        borderWidth: 1,
      }
    ]
  };

  const statusData = {
    labels: charts.studentStatusStats.map(s => s._id || 'Active'),
    datasets: [
      {
        data: charts.studentStatusStats.map(s => s.count),
        backgroundColor: ['#31B057', '#f59e0b', '#ef4444', '#76837B'],
        borderWidth: 1
      }
    ]
  };

  const resultsRatioData = {
    labels: ['Daabacan', 'Sugaya'],
    datasets: [
      {
        data: [charts.resultStats.published, charts.resultStats.pending],
        backgroundColor: ['#004D00', '#f1f5f9'],
        borderColor: ['#004D00', '#cbd5e1'],
        borderWidth: 1
      }
    ]
  };

  const semesterStatsData = {
    labels: charts.semesterStats.map(s => s.semesterName),
    datasets: [
      {
        label: 'Dhibcaha Celceliska (%)',
        data: charts.semesterStats.map(s => s.avgMarks),
        borderColor: '#38C65B',
        backgroundColor: 'rgba(56, 198, 91, 0.05)',
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#38C65B'
      }
    ]
  };

  const cardItems = [
    { title: 'Wadarta Ardayda', value: cards.totalStudents, icon: Users, iconBg: 'bg-[#2563EB]', iconText: 'text-white' },
    { title: 'Natiijada Daabacan', value: cards.publishedResults, icon: Award, iconBg: 'bg-[#31B057]', iconText: 'text-white' },
    { title: 'Natiijada Sugaya', value: cards.pendingResults, icon: ShieldAlert, iconBg: 'bg-[#F59E0B]', iconText: 'text-white' },
    { title: 'Fakultadiyada', value: cards.totalFaculties, icon: FolderKanban, iconBg: 'bg-[#7C3AED]', iconText: 'text-white' },
    { title: 'Qaybaha', value: cards.totalDepartments, icon: Compass, iconBg: 'bg-[#004D00]', iconText: 'text-white' },
    { title: 'Koorsooyinka', value: cards.totalCourses, icon: BookOpen, iconBg: 'bg-[#0891B2]', iconText: 'text-white' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Warbixin Guud</h1>
        <p className="text-xs text-gray-400 mt-1">Xaalada nidaamka, tirakoobka waxqabadka, iyo ficilada degdegga ah ee waxbarashada.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cardItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.04 }}
              className="rounded-xl border border-gray-150 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors flex items-center gap-3"
            >
              <div className={`rounded-xl p-3 shrink-0 ${item.iconBg} ${item.iconText} shadow-md`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-tight truncate">{item.title}</p>
                <span className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{item.value}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm">Qaybinta Darajooyinka GPA</h3>
          <div className="h-56 flex items-center justify-center">
            {charts.gpaDistribution.length === 0 ? (
              <span className="text-xs text-gray-400">Ma jiraan natiijooyin daabacan oo la falanqeeyo.</span>
            ) : (
              <Bar data={gpaDistData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm">Waxqabadka Darajooyinka Semestarka</h3>
          <div className="h-56 flex items-center justify-center">
            {charts.semesterStats.length === 0 ? (
              <span className="text-xs text-gray-400">Ma jiraan xog celcelis ah oo semestarka ah.</span>
            ) : (
              <Line data={semesterStatsData} options={{ responsive: true }} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm">Qaybinta Xaalada Ardayda</h3>
          <div className="h-56 flex items-center justify-center">
            <Doughnut data={statusData} options={{ responsive: true, plugins: { legend: { position: 'right' } } }} />
          </div>
        </div>

        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm">Xaalada Daabacida Dhibcaha</h3>
          <div className="h-56 flex items-center justify-center">
            <Pie data={resultsRatioData} options={{ responsive: true }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm">Ficillo Degdeg Ah</h3>
          <div className="space-y-3.5">
            <a
              href="/admin/students"
              className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-gray-850 dark:hover:bg-gray-800 transition"
            >
              <div className="rounded bg-[#31B057]/10 p-2 text-[#31B057]"><Plus className="h-4 w-4" /></div>
              <div>
                <span className="block text-xs font-semibold">Ku Dar Arday</span>
                <span className="text-[10px] text-gray-400">Diiwaan geli profile isticmaale cusub</span>
              </div>
            </a>
            <a
              href="/admin/results"
              className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-gray-850 dark:hover:bg-gray-800 transition"
            >
              <div className="rounded bg-[#38C65B]/10 p-2 text-[#38C65B]"><Upload className="h-4 w-4" /></div>
              <div>
                <span className="block text-xs font-semibold">Soo Kaxayso Dhibcaha</span>
                <span className="text-[10px] text-gray-400">Ku dar darajooyinka Excel si badan</span>
              </div>
            </a>
            <a
              href="/admin/results"
              className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-gray-850 dark:hover:bg-gray-800 transition"
            >
              <div className="rounded bg-[#004D00]/10 p-2 text-[#004D00]"><Send className="h-4 w-4" /></div>
              <div>
                <span className="block text-xs font-semibold">Daabac Darajooyinka</span>
                <span className="text-[10px] text-gray-400">Daabac darajooyinka sugaya ardayda</span>
              </div>
            </a>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm">Ficilladii Ugu Dambeeyey ee Baaritaanka</h3>
          <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
            {recentLogs.length === 0 ? (
              <div className="text-center text-xs text-gray-400 py-12">Wali ma jiraan diiwaanadii baaritaanka.</div>
            ) : (
              recentLogs.map((log) => (
                <div key={log._id} className="flex items-start justify-between gap-3 text-xs border-b border-gray-50 pb-3 last:border-0 last:pb-0 dark:border-gray-800/40">
                  <div>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{log.action}</span>
                    <p className="text-[10px] text-gray-400 mt-0.5">{log.details}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-[10px] text-gray-400">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </span>
                    <span className="text-[9px] font-bold text-[#31B057] bg-[#31B057]/10 rounded px-1.5 py-0.5 mt-1 inline-block capitalize">
                      {log.user?.role || 'Maamule'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
