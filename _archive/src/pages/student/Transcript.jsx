import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Download, Printer, FileText, CheckCircle, ShieldCheck } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import QRCode from 'qrcode';

const StudentTranscript = () => {
  const [transcriptData, setTranscriptData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    const fetchTranscript = async () => {
      try {
        const { data } = await apiClient.get('/student/transcript');
        if (data.success) {
          setTranscriptData(data.data);
          
          // Generate QR Code data URL
          const qrData = await QRCode.toDataURL(data.data.qrUrl);
          setQrCodeUrl(qrData);
        }
      } catch (err) {
        console.error('Failed to load transcript:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTranscript();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (!transcriptData) return;

    const doc = new jsPDF();
    const t = transcriptData;

    // Title & Logo Header
    doc.setFillColor(14, 165, 233); // sky-500
    doc.rect(0, 0, 210, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('Helvetica', 'bold');
    doc.text('Zayd Binu Thaabit University - Academic Transcript', 14, 10);

    // Student Info Panel
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.text('Student ID:', 14, 25);
    doc.text('Registration No:', 14, 30);
    doc.text('Full Name:', 14, 35);
    doc.text('Faculty:', 14, 40);
    doc.text('Department:', 14, 45);
    doc.text('Program:', 14, 50);

    doc.setFont('Helvetica', 'normal');
    doc.text(t.student.studentId, 45, 25);
    doc.text(t.student.regNumber, 45, 30);
    doc.text(t.student.fullName, 45, 35);
    doc.text(t.student.faculty, 45, 40);
    doc.text(t.student.department, 45, 45);
    doc.text(t.student.program, 45, 50);

    // Seperator
    doc.setDrawColor(220, 220, 220);
    doc.line(14, 55, 196, 55);

    let startY = 62;

    // Loop Semesters
    t.semesters.forEach((sem, idx) => {
      // Semester Header
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(`${sem.semester.name} (${sem.semester.academicYear})`, 14, startY);
      
      const columns = ['Course Code', 'Course Name', 'Credit Hours', 'Marks', 'Grade', 'GP', 'Remark'];
      const rows = sem.courses.map(c => [
        c.code,
        c.name,
        c.creditHours.toString(),
        c.marks.toString() + '%',
        c.grade,
        c.gradePoint.toFixed(2),
        c.remark
      ]);

      doc.autoTable({
        head: [columns],
        body: rows,
        startY: startY + 3,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [0, 77, 0] }, // primary-800
        margin: { left: 14, right: 14 }
      });

      const tableHeight = doc.lastAutoTable.finalY;
      
      // Semester Summary SGPA
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`Semester SGPA: ${sem.sgpa.toFixed(2)}  |  Credits Completed: ${sem.creditsEarned}`, 14, tableHeight + 6);
      
      startY = tableHeight + 15;
    });

    // Transcript Summary Panel
    if (startY > 230) {
      doc.addPage();
      startY = 20;
    }

    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(248, 250, 252);
    doc.rect(14, startY, 182, 24, 'FD');

    doc.setTextColor(30, 41, 59);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Cumulative Academic Summary', 18, startY + 6);
    
    doc.setFont('Helvetica', 'normal');
    doc.text(`Overall Cumulative GPA (CGPA):  ${t.cgpa.toFixed(2)}`, 18, startY + 12);
    doc.text(`Total Credits Earned:  ${t.totalCreditsEarned} / 120 credits`, 18, startY + 18);
    doc.text(`Academic Standing:  ${t.academicStanding}`, 110, startY + 12);
    doc.text(`Date Issued:  ${new Date(t.dateGenerated).toLocaleDateString()}`, 110, startY + 18);

    // Signatures & QR Code
    const sigY = startY + 35;
    doc.setFont('Helvetica', 'bold');
    doc.text('Dean of Science & Engineering', 14, sigY + 15);
    doc.text('Office of the Registrar', 110, sigY + 15);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('_____________________________', 14, sigY + 10);
    doc.text('_____________________________', 110, sigY + 10);
    doc.text('Digital Signature Approved', 14, sigY + 19);
    doc.text('Official Seal Registered', 110, sigY + 19);

    // Add QR Code
    if (qrCodeUrl) {
      doc.addImage(qrCodeUrl, 'PNG', 166, sigY - 2, 28, 28);
      doc.setFontSize(7);
      doc.text('Scan to Verify Online', 166, sigY + 28);
    }

    doc.save(`Transcript_${t.student.studentId}.pdf`);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-1/4 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-96 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
      </div>
    );
  }

  const t = transcriptData;

  return (
    <div className="space-y-8">
      {/* Action Header bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Academic Transcript</h1>
          <p className="text-xs text-gray-400 mt-1">Export your official university academic records and transcript.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 transition"
          >
            <Printer className="h-4 w-4" /> Print Transcript
          </button>
          <button
            onClick={handleDownloadPDF}
            className="flex items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-[#279a48] transition"
          >
            <Download className="h-4 w-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Transcript Page Panel */}
      <div className="rounded-2xl border border-gray-150 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors print-shadow-none">
        
        {/* Verification Check Badge */}
        <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-6 dark:border-gray-800/80">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Official Certified Record</span>
              <span className="text-[10px] text-gray-400">Verifiable via cryptographic QR seal</span>
            </div>
          </div>
          <span className="hidden text-xs text-gray-400 md:block">Issue Date: {new Date(t.dateGenerated).toLocaleDateString()}</span>
        </div>

        {/* University Header */}
        <div className="text-center py-4 border-b border-dashed border-gray-200 dark:border-gray-800">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white uppercase font-sans">
            Zayd Binu Thaabit University
          </h2>
          <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Office of academic registries • Transcript of records</p>
        </div>

        {/* Student info grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 text-sm">
          <div className="space-y-2 border-r border-gray-100 pr-4 dark:border-gray-800/60">
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">Student Name:</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{t.student.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">Student ID:</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{t.student.studentId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">Registration No:</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{t.student.regNumber}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">Faculty:</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{t.student.faculty}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">Department:</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{t.student.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">Program:</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{t.student.program}</span>
            </div>
          </div>
        </div>

        {/* Semesters list */}
        <div className="mt-10 space-y-10">
          {t.semesters.map((sem, idx) => (
            <div key={idx} className="space-y-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
                <h4 className="font-bold text-gray-900 dark:text-white text-base">
                  {sem.semester.name} <span className="text-xs text-gray-400 font-normal">({sem.semester.academicYear})</span>
                </h4>
                <div className="flex gap-4 text-xs">
                  <span>SGPA: <strong>{sem.sgpa.toFixed(2)}</strong></span>
                  <span>Credits Completed: <strong>{sem.creditsEarned}</strong></span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 dark:border-gray-800 uppercase font-semibold">
                      <th className="py-2.5">Course Code</th>
                      <th className="py-2.5">Course Name</th>
                      <th className="py-2.5 text-center">Credit Hours</th>
                      <th className="py-2.5 text-center">Marks</th>
                      <th className="py-2.5 text-center">Grade</th>
                      <th className="py-2.5 text-center">GP</th>
                      <th className="py-2.5 text-right">Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-800/40">
                    {sem.courses.map((c, i) => (
                      <tr key={i} className="text-gray-700 dark:text-gray-300">
                        <td className="py-3 font-semibold text-gray-900 dark:text-white">{c.code}</td>
                        <td className="py-3">{c.name}</td>
                        <td className="py-3 text-center">{c.creditHours}</td>
                        <td className="py-3 text-center">{c.marks}%</td>
                        <td className="py-3 text-center font-bold">{c.grade}</td>
                        <td className="py-3 text-center">{c.gradePoint.toFixed(2)}</td>
                        <td className="py-3 text-right font-medium">{c.remark}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>

        {/* Transcript Cumulative Summary */}
        <div className="mt-12 rounded-xl bg-gray-50 border border-gray-150 p-5 dark:bg-gray-950 dark:border-gray-800 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-2 text-sm">
            <h4 className="font-bold text-gray-900 dark:text-white">Cumulative Transcript Summary</h4>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1">
              <div><span className="text-gray-400">Cumulative GPA (CGPA):</span> <strong className="text-gray-900 dark:text-white ml-1">{t.cgpa.toFixed(2)}</strong></div>
              <div><span className="text-gray-400">Academic Standing:</span> <strong className="text-gray-900 dark:text-white ml-1">{t.academicStanding}</strong></div>
              <div><span className="text-gray-400">Total Credits Earned:</span> <strong className="text-gray-900 dark:text-white ml-1">{t.totalCreditsEarned} / 120</strong></div>
              <div><span className="text-gray-400">Date Issued:</span> <span className="text-gray-700 dark:text-gray-300 ml-1">{new Date(t.dateGenerated).toLocaleDateString()}</span></div>
            </div>
          </div>

          {/* QR seal */}
          {qrCodeUrl && (
            <div className="flex flex-col items-center gap-1.5 shrink-0 bg-white p-3 rounded-lg border border-gray-150 dark:bg-gray-900 dark:border-gray-800 shadow-sm">
              <img src={qrCodeUrl} alt="Verification QR Code" className="h-20 w-20" />
              <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Verifiable Seal</span>
            </div>
          )}
        </div>

        {/* Signature lines */}
        <div className="mt-16 flex flex-col sm:flex-row sm:justify-between gap-12 text-sm border-t border-gray-100 pt-10 dark:border-gray-800">
          <div className="space-y-4">
            <div className="h-10 border-b border-gray-200 dark:border-gray-750"></div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">Dean of Science & Engineering</p>
              <p className="text-xs text-gray-400 mt-0.5">Approved via Institutional digital signature</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="h-10 border-b border-gray-200 dark:border-gray-750"></div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">Office of the Registrar</p>
              <p className="text-xs text-gray-400 mt-0.5">Issued and sealed under university regulations</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StudentTranscript;
