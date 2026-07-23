import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../api/client';
import { User, Phone, Mail, MapPin, Calendar, BookOpen, Camera, ShieldAlert } from 'lucide-react';

const StudentProfile = () => {
  const { updateProfilePhoto } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoFile, setPhotoFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const fetchProfile = async () => {
    try {
      const { data } = await apiClient.get('/student/profile');
      if (data.success) {
        setProfile(data.data);
      }
    } catch (err) {
      console.error('Failed to load profile:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setStatusMsg({ type: '', text: '' });
    }
  };

  const handlePhotoUpload = async () => {
    if (!photoFile) return;
    setUploadLoading(true);
    const res = await updateProfilePhoto(photoFile);
    setUploadLoading(false);

    if (res.success) {
      setStatusMsg({ type: 'success', text: 'Profile photo updated successfully!' });
      setPhotoFile(null);
      fetchProfile(); // reload profile details
    } else {
      setStatusMsg({ type: 'error', text: res.message });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="h-64 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800 md:col-span-2"></div>
          <div className="h-64 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Banner & Photo Profile Section */}
      <div className="relative rounded-2xl bg-white border border-gray-150 p-6 shadow-sm dark:bg-gray-900 dark:border-gray-800">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          {/* Photo upload container */}
          <div className="relative mx-auto md:mx-0 shrink-0">
            <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-[#31B057]/20 bg-gray-100 dark:bg-gray-800">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
              ) : profile?.profilePhoto ? (
                <img src={`http://localhost:5000${profile.profilePhoto}`} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-400">
                  <User className="h-16 w-16" />
                </div>
              )}
            </div>
            
            {/* Input Overlay */}
            <label className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#31B057] text-white shadow-md hover:bg-[#279a48] transition">
              <Camera className="h-5 w-5" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>

          <div className="text-center md:text-left flex-1">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{profile?.fullName}</h2>
            <p className="text-sm text-gray-400 mt-1">{profile?.program} • Department of {profile?.department?.name}</p>
            <div className="mt-3 flex flex-wrap gap-2 justify-center md:justify-start">
              <span className="rounded-full bg-[#31B057]/10 px-3 py-1 text-xs font-semibold text-[#31B057] dark:bg-[#004D00]/40 dark:text-[#38C65B]">
                ID: {profile?.studentId}
              </span>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                Reg: {profile?.regNumber}
              </span>
            </div>

            {/* Photo change confirm controls */}
            {photoFile && (
              <div className="mt-4 flex items-center justify-center md:justify-start gap-2">
                <button
                  onClick={handlePhotoUpload}
                  disabled={uploadLoading}
                  className="rounded-lg bg-[#31B057] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50"
                >
                  {uploadLoading ? 'Uploading...' : 'Save Photo'}
                </button>
                <button
                  onClick={() => {
                    setPhotoFile(null);
                    setPreviewUrl('');
                  }}
                  className="rounded-lg border border-gray-200 px-3.5 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-850 dark:text-gray-300"
                >
                  Cancel
                </button>
              </div>
            )}

            {statusMsg.text && (
              <p className={`mt-2 text-xs font-medium ${statusMsg.type === 'success' ? 'text-emerald-500' : 'text-red-500'}`}>
                {statusMsg.text}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Core Personal Information Card */}
        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:col-span-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Personal Details</h3>
          <div className="grid grid-cols-1 gap-y-5 sm:grid-cols-2 sm:gap-x-6">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Email Address</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.email}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Phone Number</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.phone}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Date of Birth</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  {new Date(profile?.dob).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Gender</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.gender}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 sm:col-span-2">
              <MapPin className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Home Address</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.address || 'Not Provided'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Details Card */}
        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 font-sans">Academic Information</h3>
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <BookOpen className="h-5 w-5 text-[#31B057] mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Faculty</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.faculty?.name}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-[#31B057] mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Enrollment Year</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.admissionYear}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-[#31B057] mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Academic Status</span>
                <span className="inline-block mt-0.5 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400">
                  {profile?.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contact Card */}
        <div className="rounded-xl border border-gray-150 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:col-span-3">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Emergency Contact</h3>
          <div className="grid grid-cols-1 gap-y-5 sm:grid-cols-3 sm:gap-x-6">
            <div>
              <span className="block text-xs font-medium text-gray-400">Contact Name</span>
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.emergencyContact?.name}</span>
            </div>
            <div>
              <span className="block text-xs font-medium text-gray-400">Relationship</span>
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.emergencyContact?.relationship}</span>
            </div>
            <div className="flex items-start gap-2">
              <Phone className="h-4 w-4 text-gray-400 mt-0.5" />
              <div>
                <span className="block text-xs font-medium text-gray-400">Emergency Phone</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{profile?.emergencyContact?.phone}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
