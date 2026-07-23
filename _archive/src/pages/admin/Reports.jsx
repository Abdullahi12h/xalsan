import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Search, Download, ClipboardList, RefreshCw, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';

const AdminReports = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [courses, setCourses] = useState([]);

  // Report filters state
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedSem, setSelectedSem] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');

  const fetchFiltersAndLogs = async () => {
    setLoading(true);
    try {
      const [facultiesRes, deptsRes, semRes, coursesRes, logsRes] = await Promise.all([
        apiClient.get('/admin/faculties'),
        apiClient.get('/admin/departments'),
        apiClient.get('/admin/semesters'),
        apiClient.get('/admin/courses'),
        apiClient.get('/admin/dashboard')
      ]);

      if (facultiesRes.data.success) setFaculties(facultiesRes.data.data);
      if (deptsRes.data.success) setDepartments(deptsRes.data.data);
      if (semRes.data.success) setSemesters(semRes.data.data);
      if (coursesRes.data.success) setCourses(coursesRes.data.data);
      if (logsRes.data.success) setLogs(logsRes.data.data.recentLogs || []);
    } catch (err) {
      console.error('Soo rarida liisku way fashilantay:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersAndLogs();
  }, []);

  const handleExportStudents = async () => {
    try {
      const { data } = await apiClient.get(`/admin/students?faculty=${selectedFaculty}&department=${selectedDept}&limit=1000`);
      if (data.success && data.data.length > 0) {
        const headers = [{ A: 'Lambar Ardayga', B: 'Lambarka Diiwaangelinta', C: 'Magaca Buuxa', D: 'Email', E: 'Taleefan', F: 'Macacida', G: 'Qaybta', H: 'Barnamijka', I: 'Xaaladda' }];
        const rows = data.data.map(s => ({
          A: s.studentId,
          B: s.regNumber,
          C: s.fullName,
          D: s.email,
          E: s.phone,
          F: s.faculty?.name || '',
          G: s.department?.name || '',
          H: s.program,
          I: s.status
        }));

        const ws = XLSX.utils.json_to_sheet([...headers, ...rows], { skipHeader: true });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Diiwaanka Ardayda");
        XLSX.writeFile(wb, "Diiwaanka_Ardayda.xlsx");
      } else {
        alert('Arday waxaa la waayay oo isku xiran.');
      }
    } catch (err) {
      alert('Soo dhoofintu way fashilantay');
    }
  };

  const handleExportGrades = async () => {
    try {
      const { data } = await apiClient.get(`/admin/results?semester=${selectedSem}&course=${selectedCourse}&limit=5000`);
      if (data.success && data.data.length > 0) {
        const headers = [{ A: 'Lambar Ardayga', B: 'Magaca Ardayga', C: 'Wasilidda', D: 'Koodhka Koorsada', E: 'Magaca Koorsada', F: 'Dhibcaha', G: 'Darajo', H: 'Qiimaha Darajo', I: 'Faahfaahin', J: 'Xaaladda' }];
        const rows = data.data.map(r => ({
          A: r.student?.studentId || '',
          B: r.student?.fullName || '',
          C: r.semester?.name || '',
          D: r.course?.code || '',
          E: r.course?.name || '',
          F: r.marks,
          G: r.grade,
          H: r.gradePoint.toFixed(2),
          I: r.remark,
          J: r.status
        }));

        const ws = XLSX.utils.json_to_sheet([...headers, ...rows], { skipHeader: true });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Darajooyinka Waxbarashada");
        XLSX.writeFile(wb, "Warbixinta_Darajooyinka.xlsx");
      } else {
        alert('Natiijooyin waxaa la waayay oo isku xiran.');
      }
    } catch (err) {
      alert('Soo dhoofintu way fashilantay');
    }
  };

  const filteredLogs = logs.filter(l =>
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.details.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-1/4 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-64 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Warbixinno & Liiska Ficillada</h1>
        <p className="text-xs text-gray-400 mt-1 font-sans">Soo saar diiwaanka diiwaangelinta iyo darajooyinka, oo eeg liiska galitaanka nidaamka.</p>
      </div>

      {/* Reports panels */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        
        {/* Student Enrollment Report */}
        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#31B057]" /> Diiwaanka Diiwaangelinta Ardayda
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400">Gacanta Macacida</label>
              <select
                value={selectedFaculty}
                onChange={(e) => setSelectedFaculty(e.target.value)}
                className="mt-1.5 block w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-850 dark:text-gray-300"
              >
                <option value="">Dhammaan Macaahidda</option>
                {faculties.map((f) => (
                  <option key={f._id} value={f._id}>{f.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400">Gacanta Qaybta</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="mt-1.5 block w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-855 dark:text-gray-300"
              >
                <option value="">Dhammaan Qaybaha</option>
                {departments.filter(d => !selectedFaculty || d.faculty?._id === selectedFaculty).map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleExportStudents}
              className="mt-2 flex w-full justify-center items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#279a48] transition"
            >
              <Download className="h-4 w-4" /> Soo dhoofi Diiwaanka Ardayda (Excel)
            </button>
          </div>
        </div>

        {/* Academic Results Report */}
        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="font-bold text-gray-950 dark:text-white mb-4 text-sm flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#31B057]" /> Liiska Waxqabadka Waxbarashada
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400">Gacanta Wasilidda</label>
              <select
                value={selectedSem}
                onChange={(e) => setSelectedSem(e.target.value)}
                className="mt-1.5 block w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-850 dark:text-gray-300"
              >
                <option value="">Dhammaan Wasilooyinka</option>
                {semesters.map((s) => (
                  <option key={s._id} value={s._id}>{s.name} ({s.academicYear})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400">Gacanta Koorsada</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="mt-1.5 block w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-855 dark:text-gray-300"
              >
                <option value="">Dhammaan Koorsooyinka</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleExportGrades}
              className="mt-2 flex w-full justify-center items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#279a48] transition"
            >
              <Download className="h-4 w-4" /> Soo dhoofi Diiwaanka Darajooyinka (Excel)
            </button>
          </div>
        </div>

      </div>

      {/* Audit Logs view */}
      <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
          <h3 className="font-bold text-gray-950 dark:text-white text-sm">Liiska Ficillada Nidaamka</h3>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Raadi ficillada..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-xs focus:border-[#31B057] focus:bg-white focus:outline-none dark:border-gray-850 dark:bg-gray-950 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 dark:border-gray-850 font-semibold uppercase">
                <th className="py-3">Ficil</th>
                <th className="py-3">Faahfaahin</th>
                <th className="py-3 text-center">Cinwaanka IP</th>
                <th className="py-3 text-right">Wakhtiga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/40">
              {filteredLogs.map((log) => (
                <tr key={log._id} className="text-gray-700 dark:text-gray-300">
                  <td className="py-3 font-semibold text-gray-900 dark:text-white">{log.action}</td>
                  <td className="py-3">{log.details}</td>
                  <td className="py-3 text-center font-medium">{log.ipAddress}</td>
                  <td className="py-3 text-right text-gray-400">
                    {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
