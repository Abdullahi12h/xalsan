import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer, Download, LogOut, GraduationCap } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { calculateGPAForSemester, calculateCGPA } from '../../services/gpaService';
import SystemLockScreen from '../../components/SystemLockScreen';

const ResultCard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState([]);

  const [systemSettings, setSystemSettings] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [profRes, resRes, sysRes] = await Promise.all([
          apiClient.get('/student/profile'),
          apiClient.get('/student/results'),
          apiClient.get('/system/status')
        ]);
        if (profRes.data.success) setProfile(profRes.data.data);
        if (resRes.data.success) setResults(resRes.data.data);
        if (sysRes.data.success) setSystemSettings(sysRes.data.data);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#38C65B]/30 border-t-[#31B057]"></div>
          <p className="text-sm text-gray-500">Waa soo raraya...</p>
        </div>
      </div>
    );
  }

  if (systemSettings?.isSystemLocked) {
    return <SystemLockScreen systemSettings={systemSettings} studentProfile={profile} />;
  }

  const semMap = {};
  results.forEach((r) => {
    const id = r.semester?._id;
    if (!id) return;
    if (!semMap[id]) semMap[id] = { semester: r.semester, rows: [] };
    semMap[id].rows.push(r);
  });
  const grouped = Object.values(semMap).map(({ semester, rows }) => ({
    semester,
    rows,
    gpa: calculateGPAForSemester(rows),
  }));

  const allRows = results;
  const cgpaInfo = results.length > 0 ? calculateCGPA(results) : null;
  const allPassed = allRows.every((r) => r.grade !== 'F');
  const totalMarks = allRows.reduce((s, r) => s + (r.marks || 0), 0);
  const totalCredits = allRows.reduce((s, r) => s + (r.course?.creditHours || 0), 0);
  const avg = allRows.length > 0 ? (totalMarks / allRows.length).toFixed(1) : '0';

  const acadYear = grouped.length > 0 ? grouped[0].semester?.academicYear || 'N/A' : 'N/A';

  const handleDownloadPDF = () => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('ZAYD BINU THAABIT UNIVERSITY', pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('OFFICIAL EXAMINATION RESULT', pageWidth / 2, 27, { align: 'center' });

    doc.setDrawColor(0);
    doc.setLineWidth(0.5);
    doc.line(20, 30, pageWidth - 20, 30);

    doc.setFontSize(10);
    let y = 40;
    const leftCol = 25;

    const info = [
      ['Student Name:', profile?.fullName || user?.profile?.fullName || 'N/A'],
      ['Student ID:', profile?.studentId || 'N/A'],
      ['Faculty:', profile?.faculty?.name || profile?.program || 'N/A'],
      ['Department:', profile?.department?.name || 'N/A'],
      ['Academic Year:', acadYear],
      ['Date Issued:', new Date().toLocaleDateString('en-GB')],
    ];

    info.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, leftCol, y);
      doc.setFont('helvetica', 'normal');
      doc.text(String(value), leftCol + 35, y);
      y += 7;
    });

    y += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);

    const tableBody = allRows.map((res, idx) => [
      idx + 1,
      res.course?.code || '',
      res.course?.name || '',
      res.course?.creditHours || 0,
      res.marks || 0,
      res.grade || '',
      res.gradePoint?.toFixed(2) || '',
      res.remark || ''
    ]);

    doc.autoTable({
      startY: y,
      head: [['No', 'Code', 'Course Name', 'Credits', 'Marks', 'Grade', 'GP', 'Status']],
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: [0, 77, 0], fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 50 },
        3: { cellWidth: 15, halign: 'center' },
        4: { cellWidth: 15, halign: 'center' },
        5: { cellWidth: 15, halign: 'center' },
        6: { cellWidth: 15, halign: 'center' },
        7: { cellWidth: 20, halign: 'center' }
      }
    });

    let summaryY = doc.lastAutoTable.finalY + 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('SUMMARY', leftCol, summaryY);
    summaryY += 7;
    doc.setFontSize(9);

    const summaryInfo = [
      ['Total Subjects:', String(allRows.length)],
      ['Total Credits:', String(totalCredits)],
      ['Average:', `${avg}%`],
      ['CGPA:', cgpaInfo?.cgpa?.toFixed(2) || '—'],
      ['Result:', allPassed ? 'PASS' : 'FAIL'],
    ];

    summaryInfo.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, leftCol, summaryY);
      doc.setFont('helvetica', 'normal');
      doc.text(value, leftCol + 35, summaryY);
      summaryY += 6;
    });

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Official result. © ${new Date().getFullYear()} Zayd Binu Thaabit University.`, leftCol, summaryY + 10);

    doc.save(`Result_${profile?.studentId || 'student'}.pdf`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Nav */}
      <div className="no-print bg-[#004D00] border-b border-green-900">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#31B057] flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold text-white hidden sm:block" style={{ fontFamily: 'Outfit, sans-serif' }}>ZBTU Result Portal</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-100 hover:text-white px-3 py-1.5 hover:bg-green-800/50 rounded-lg transition">
              <Printer className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Daabac</span>
            </button>
            <button onClick={handleDownloadPDF} className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#31B057] text-white px-3.5 py-1.5 rounded-lg hover:bg-[#279a48] transition">
              <Download className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Download PDF</span>
            </button>
            <div className="w-px h-5 bg-green-700 mx-1"></div>
            <button onClick={handleLogout} className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-200 hover:text-red-400 px-2.5 py-1.5 hover:bg-red-500/10 rounded-lg transition">
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

        {/* University Header */}
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="Zaid Bin Thabit Institute"
            className="h-20 sm:h-24 w-auto object-contain mx-auto mb-3"
          />
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#02000B] tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Zaid Bin Thabit Institute
          </h1>
          <div className="mt-2 inline-flex items-center gap-2 bg-[#004D00] text-white px-4 py-1.5 rounded-full">
            <div className="h-1.5 w-1.5 rounded-full bg-[#38C65B]"></div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]">Official Examination Result</p>
          </div>
        </div>

        {/* Student Info */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 mb-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-black mb-4">Macluumaadka Ardayga</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3">
            {[
              ['Magaca Ardayga', profile?.fullName || user?.profile?.fullName || 'N/A'],
              ['ID Ardayga', profile?.studentId || 'N/A'],
              ['Macadka', profile?.faculty?.name || profile?.program || 'N/A'],
              ['Waaxda', profile?.department?.name || 'N/A'],
              ['Sanadka Waxbarasho', acadYear],
              ['Taariikhda', new Date().toLocaleDateString('en-GB')],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between sm:justify-start sm:gap-3 text-sm">
                <span className="text-black text-xs shrink-0">{label}</span>
                <span className="font-semibold text-slate-800">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-black">Dhammaan Maadooyinka — Natiijooyinka</h2>
            <span className="text-xs font-semibold text-[#76837B] bg-[#76837B]/10 px-2.5 py-1 rounded-md">{allRows.length} mawduuc</span>
          </div>

          {allRows.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-black">Wali natiijooyinka lama daabacin</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#004D00] text-white text-[10px] uppercase tracking-widest">
                    <th className="px-4 py-3 text-center font-semibold w-10">No</th>
                    <th className="px-4 py-3 text-left font-semibold">Semester</th>
                    <th className="px-4 py-3 text-center font-semibold">Koodhka</th>
                    <th className="px-4 py-3 text-left font-semibold">Mawduuca</th>
                    <th className="px-4 py-3 text-center font-semibold">Saacadaha</th>
                    <th className="px-4 py-3 text-center font-semibold">Dhibcaha</th>
                    <th className="px-4 py-3 text-center font-semibold">Heerka</th>
                    <th className="px-4 py-3 text-center font-semibold">GP</th>
                    <th className="px-4 py-3 text-center font-semibold">Xaaladda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {allRows.map((res, idx) => (
                    <tr key={res._id} className="hover:bg-[#38C65B]/5 transition-colors">
                      <td className="px-4 py-3 text-center text-black text-xs">{idx + 1}</td>
                      <td className="px-4 py-3 text-black text-xs font-medium">{res.semester?.name || '—'}</td>
                      <td className="px-4 py-3 text-center font-bold text-slate-800 font-mono text-xs">{res.course?.code}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">{res.course?.name}</td>
                      <td className="px-4 py-3 text-center text-black">{res.course?.creditHours}</td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-800">{res.marks}%</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                          res.grade === 'A+' || res.grade === 'A' ? 'bg-[#38C65B]/10 text-[#004D00]' :
                          res.grade === 'B+' || res.grade === 'B' ? 'bg-blue-50 text-blue-700' :
                          res.grade === 'C+' || res.grade === 'C' ? 'bg-amber-50 text-amber-700' :
                          res.grade === 'F' ? 'bg-red-50 text-red-600' :
                          'bg-orange-50 text-orange-700'
                        }`}>{res.grade}</span>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600 text-xs">{res.gradePoint?.toFixed(2)}</td>
                      <td className={`px-4 py-3 text-center text-xs font-semibold ${res.grade === 'F' ? 'text-red-500' : 'text-[#31B057]'}`}>
                        {res.remark}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        {allRows.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
            {[
              { label: 'Mawduucyada', value: allRows.length },
              { label: 'Saacadaha', value: totalCredits },
              { label: 'Dhibcaha', value: totalMarks },
              { label: 'Celceliska', value: `${avg}%` },
              { label: 'CGPA', value: cgpaInfo?.cgpa?.toFixed(2) || '—' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-black block mb-1">{label}</span>
                <span className="text-lg font-black text-[#02000B]" style={{ fontFamily: 'Outfit, sans-serif' }}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Result Status */}
        {allRows.length > 0 && (
          <div className={`rounded-xl border-2 p-4 flex items-center justify-between mb-6 ${
            allPassed ? 'border-[#31B057]/30 bg-[#38C65B]/5' : 'border-red-200 bg-red-50'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`h-3 w-3 rounded-full ${allPassed ? 'bg-[#31B057]' : 'bg-red-500'}`}></div>
              <span className="text-sm font-semibold text-slate-700">Heerka Natiijada</span>
            </div>
            <span className={`text-lg font-black uppercase tracking-wide ${
              allPassed ? 'text-[#004D00]' : 'text-red-600'
            }`} style={{ fontFamily: 'Outfit, sans-serif' }}>
              {allPassed ? 'PASS' : 'FAIL'}
            </span>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-t border-gray-200 pt-5 pb-8">
          <div>
            <p className="text-xs text-black">This is an official examination result issued by Zayd Binu Thaabit University.</p>
            <p className="text-xs text-black mt-1">&copy; {new Date().getFullYear()} Zayd Binu Thaabit University. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
