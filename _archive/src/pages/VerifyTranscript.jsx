import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck, ShieldAlert, Award, FileText, CheckCircle, GraduationCap, Calendar, ChevronDown, ChevronUp } from 'lucide-react';

const VerifyTranscript = () => {
  const { studentId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedSemesters, setExpandedSemesters] = useState({});

  useEffect(() => {
    const fetchVerificationData = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get(`/api/verify-transcript/${studentId}`);
        if (response.data.success) {
          setData(response.data.data);
          if (response.data.data.semesters?.length > 0) {
            setExpandedSemesters({ [response.data.data.semesters[0].semester._id]: true });
          }
        }
      } catch (err) {
        console.error('Verification error:', err);
        setError(err.response?.data?.message || 'Xaqiijintu way fashilantay. Diiwaanka ardayga lama helin ama wali lama daabacin.');
      } finally {
        setLoading(false);
      }
    };

    if (studentId) {
      fetchVerificationData();
    }
  }, [studentId]);

  const toggleSemester = (semId) => {
    setExpandedSemesters(prev => ({
      ...prev,
      [semId]: !prev[semId]
    }));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#31B057] border-t-transparent"></div>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Waa la xaqiijinayaa shahaadada adoo isticmaalaya adeegyada jaamacadda...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-white p-6 text-center shadow-lg dark:bg-gray-900 transition-all duration-300">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40 text-red-500 mb-4">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Xaqiijintu Way Fashilantay</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{error || 'Diiwaanka Ardayga Waa Khaldan Yahay.'}</p>
          <div className="flex flex-col gap-3">
            <Link
              to="/login"
              className="inline-flex w-full justify-center rounded-lg bg-[#31B057] px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#279a48] transition"
            >
              Ku Soo Noqo Goobta Ardayga
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { student, semesters, cgpa, totalCreditsEarned, academicStanding, dateGenerated } = data;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 transition-colors duration-300 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        
        <div className="mb-8 rounded-2xl border border-[#31B057]/20 bg-white p-6 shadow-md dark:bg-gray-900 transition-all duration-300">
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-start gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#31B057]/10 dark:bg-[#31B057]/40 text-[#31B057] shadow-inner">
              <ShieldCheck className="h-10 w-10 animate-pulse" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="rounded-full bg-[#31B057]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#31B057] dark:bg-[#31B057]/20">
                  Dokumenti La Xaqiijiyay
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-black tracking-tight text-gray-900 dark:text-white">Diiwaan Waxbarasho Rasmi Ah</h1>
              <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                Diiwaankan waxbarasho waa run ah, waa la ilaaliyay, waxaana si toos ah looga soo qaatay diiwaanka ardayda ee rasmiga ah ee Zayd Binu Thaabit University.
              </p>
              <div className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-400 dark:border-gray-800">
                La xaqiijiyay: {new Date(dateGenerated).toLocaleString()} • ID Ardayga: <span className="font-semibold text-gray-600 dark:text-gray-300">{student.studentId}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-150 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900 transition-all duration-300">
          <div className="h-2 bg-gradient-to-r from-[#31B057] via-[#38C65B] to-[#02000B]"></div>

          <div className="p-6 sm:p-8 space-y-8">
            <div className="border-b border-gray-150 pb-6 dark:border-gray-800 flex flex-col items-center sm:flex-row sm:justify-between gap-4">
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
                <h2 className="text-2xl font-black tracking-tight text-[#02000b] dark:text-white">
                  ZAID BIN THABIT INSTITUTE
                </h2>
                <p className="text-xs font-bold uppercase tracking-widest text-[#31B057] mt-1">
                  OF SCIENCES OF QURAN AND ISLAMIC STUDIES • XAFIISKA DIIWAANGELINTA
                </p>
                <p className="text-[11px] text-gray-500 font-semibold mt-1.5 leading-relaxed dir-rtl" lang="ar">
                  مَعْهَدُ زَيْدِ بْنِ ثَابِتٍ لِعُلُومِ الْقُرْآنِ وَالدِّرَاسَاتِ الْإِسْلَامِيَّةِ
                </p>
              </div>
              <img 
                src="/logo.png" 
                alt="Zaid Bin Thabit Institute Logo" 
                className="h-24 w-auto object-contain"
              />
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">
                Xogta Ardayga
              </h3>
              <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 rounded-xl bg-gray-50 p-5 dark:bg-gray-950 transition-colors">
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Magac Buuxda</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{student.fullName}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">ID Ardayga</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{student.studentId}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Lambarka Diiwaanka</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{student.regNumber}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Barnaamijka</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{student.program}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Fakalti</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{student.faculty}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Waaxda</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{student.department}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Sanadka Galitaanka</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{student.admissionYear}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Xaaladda Hadda</span>
                  <span className="inline-flex mt-1 items-center rounded-full bg-[#31B057]/10 px-2.5 py-0.5 text-xs font-bold text-[#31B057]">
                    {student.status || 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">
                Guudmarka Waxqabadka
              </h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors">
                  <div className="flex justify-center text-[#31B057] mb-1">
                    <Award className="h-5 w-5" />
                  </div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">CGPA</span>
                  <span className="text-2xl font-black text-[#31B057]">{cgpa?.toFixed(2)}</span>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors">
                  <div className="flex justify-center text-[#38C65B] mb-1">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">Shahaadooyin</span>
                  <span className="text-2xl font-black text-[#38C65B]">{totalCreditsEarned}</span>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition-colors">
                  <div className="flex justify-center text-[#02000B] mb-1">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">Heerka</span>
                  <span className="text-sm font-extrabold text-[#02000B] truncate block mt-1.5">{academicStanding}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">
                Faahfaahinta Heerka Waxbarasho
              </h3>
              <div className="space-y-4">
                {semesters.map((semGroup) => {
                  const semId = semGroup.semester._id;
                  const isExpanded = !!expandedSemesters[semId];
                  return (
                    <div
                      key={semId}
                      className="overflow-hidden rounded-xl border border-gray-150 bg-white dark:border-gray-800 dark:bg-gray-950 transition-all duration-300"
                    >
                      <button
                        onClick={() => toggleSemester(semId)}
                        className="flex w-full items-center justify-between bg-gray-50/50 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                      >
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {semGroup.semester.name}
                          </span>
                          <span className="text-xs text-gray-400 mt-0.5">
                            Sanadka Waxbarasho: {semGroup.semester.academicYear}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="hidden text-right sm:block">
                            <span className="text-xs font-medium text-gray-400">SGPA:</span>{' '}
                            <span className="text-sm font-bold text-[#31B057]">
                              {semGroup.sgpa?.toFixed(2)}
                            </span>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-5 w-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-gray-100 p-4 dark:border-gray-850">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="border-b border-gray-100 text-gray-400 dark:border-gray-800 uppercase tracking-wider font-semibold">
                                  <th className="pb-2">Koodhka</th>
                                  <th className="pb-2">Magaca Course</th>
                                  <th className="pb-2 text-center">Shahaadooyin</th>
                                  <th className="pb-2 text-center">Heerka</th>
                                  <th className="pb-2 text-center">GPA</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-50 dark:divide-gray-850">
                                {semGroup.courses.map((c, i) => (
                                  <tr key={i} className="text-gray-700 dark:text-gray-300">
                                    <td className="py-2.5 font-bold text-gray-950 dark:text-white">{c.code}</td>
                                    <td className="py-2.5 font-medium">{c.name}</td>
                                    <td className="py-2.5 text-center font-semibold">{c.creditHours}</td>
                                    <td className="py-2.5 text-center">
                                      <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                        c.grade === 'F'
                                          ? 'bg-red-500/10 text-red-500'
                                          : c.grade.startsWith('A')
                                          ? 'bg-[#31B057]/10 text-[#31B057]'
                                          : 'bg-[#31B057]/10 text-[#31B057]'
                                      }`}>
                                        {c.grade}
                                      </span>
                                    </td>
                                    <td className="py-2.5 text-center font-bold text-gray-900 dark:text-white">{c.gradePoint?.toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          
                          <div className="mt-3 flex items-center justify-between bg-gray-50 p-2.5 rounded-lg text-xs font-semibold sm:hidden dark:bg-gray-950">
                            <span className="text-gray-400">SGPA:</span>
                            <span className="text-[#31B057]">{semGroup.sgpa?.toFixed(2)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-xs text-gray-400 text-center md:text-left space-y-1">
                <p>Waxaa aad xaqiijin kartaa shahaadadan wakhti kasta adoo isticmaalaya link-ka QR-ka ee amniga ah ee ku qoran shahaadada PDF-ka.</p>
                <p>© {new Date().getFullYear()} Zayd Binu Thaabit University. Xuquuqda Dhammaan Waa La Kaydiyay.</p>
              </div>

              <div className="flex items-center gap-3 border-2 border-[#31B057]/30 rounded-xl px-4 py-2.5 text-[#31B057] bg-[#31B057]/5 select-none rotate-2">
                <ShieldCheck className="h-7 w-7" />
                <div className="text-left font-black tracking-wider leading-none">
                  <span className="text-[10px] block">DIIWAAN RASMI AH</span>
                  <span className="text-xs">WAA LA XAQIIJIYAY</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default VerifyTranscript;
