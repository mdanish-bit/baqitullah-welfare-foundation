import React, { useState } from 'react';
import { CheckCircle2, Search, Upload } from 'lucide-react';

interface TrackedApplication {
  trackingNo: string;
  studentName: string;
  applyingClass: string;
  welfareCategory: string;
  boardingRequired: boolean;
  status: string;
  reviewerNotes: string;
  createdAt?: string;
}

export const AdmissionPortalPage: React.FC = () => {
  const [studentName, setStudentName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [applyingClass, setApplyingClass] = useState('Grade 4');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('Mother');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [address, setAddress] = useState('');
  const [welfareCategory, setWelfareCategory] = useState('Orphan / Deserving');
  const [boardingRequired, setBoardingRequired] = useState(true);
  const [photoFileName, setPhotoFileName] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [documentFileName, setDocumentFileName] = useState('');
  const [documentDataUrl, setDocumentDataUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<TrackedApplication | null>(null);

  const [trackingInput, setTrackingInput] = useState('BWF-ADM-2026-1002');
  const [trackedResult, setTrackedResult] = useState<TrackedApplication | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  const handleFileRead = (
    file: File | undefined,
    isDoc: boolean,
  ) => {
    if (!file) return;
    if (file.size > 1400000) {
      setError('File size must be under 1.4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (isDoc) {
        setDocumentFileName(file.name);
        setDocumentDataUrl(result);
      } else {
        setPhotoFileName(file.name);
        setPhotoDataUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          dateOfBirth,
          gender,
          applyingClass,
          guardianName,
          guardianRelation,
          guardianPhone,
          guardianEmail,
          address,
          welfareCategory,
          boardingRequired,
          photoFileName,
          photoDataUrl,
          documentFileName,
          documentDataUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Unable to submit application.');
      setSubmittedApp(json.application);
      setTrackingInput(json.application.trackingNo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackedResult(null);
    if (!trackingInput.trim()) return;
    const res = await fetch(`/api/admissions/track/${encodeURIComponent(trackingInput.trim())}`);
    const json = await res.json();
    if (!res.ok) {
      setTrackError(json.error || 'Tracking number not found.');
    } else {
      setTrackedResult(json.application);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
          Online Admission Portal
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
          Student Admission & Hostel Scholarship Application
        </h1>
        <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">
          Complete student and guardian information below to apply for admission. Upon submission,
          an automatic tracking number is issued to check Pending, Waitlisted, Approved, or
          Rejected status.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white border border-[#E2E7E1] p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
                Student Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">Gender *</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Applying Class *
                  </label>
                  <select
                    value={applyingClass}
                    onChange={(e) => setApplyingClass(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm bg-white"
                  >
                    {Array.from({ length: 10 }, (_, idx) => `Grade ${idx + 1}`).map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6EBE5]">
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
                Guardian & Welfare Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Guardian Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Relationship *
                  </label>
                  <input
                    type="text"
                    required
                    value={guardianRelation}
                    onChange={(e) => setGuardianRelation(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Guardian Email
                  </label>
                  <input
                    type="email"
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Residential Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                    Support Category
                  </label>
                  <select
                    value={welfareCategory}
                    onChange={(e) => setWelfareCategory(e.target.value)}
                    className="w-full border border-[#D7DDD6] px-3 py-2 text-sm bg-white"
                  >
                    <option value="Orphan / Deserving">Orphan / Deserving</option>
                    <option value="Low-Income Scholarship">Low-Income Scholarship</option>
                    <option value="Standard Admission">Standard Admission</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs text-[#2E3D35] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={boardingRequired}
                      onChange={(e) => setBoardingRequired(e.target.checked)}
                      className="accent-[#0F3D2E]"
                    />
                    <span>Request Hostel / Boarding Residence</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Uploads */}
            <div className="pt-4 border-t border-[#E6EBE5] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-dashed border-[#B7C3BA] p-4 bg-[#F9FAF8]">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E] mb-2">
                  <Upload className="w-4 h-4" />
                  <span>Student Photograph (PNG/JPG)</span>
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFileRead(e.target.files?.[0], false)}
                  className="text-xs w-full"
                />
                {photoFileName && (
                  <p className="mt-1.5 text-[11px] text-[#0F3D2E]">Attached: {photoFileName}</p>
                )}
              </div>

              <div className="border border-dashed border-[#B7C3BA] p-4 bg-[#F9FAF8]">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E] mb-2">
                  <Upload className="w-4 h-4" />
                  <span>Birth / Guardian Document (PDF/JPG)</span>
                </label>
                <input
                  type="file"
                  accept="application/pdf,image/png,image/jpeg"
                  onChange={(e) => handleFileRead(e.target.files?.[0], true)}
                  className="text-xs w-full"
                />
                {documentFileName && (
                  <p className="mt-1.5 text-[11px] text-[#0F3D2E]">Attached: {documentFileName}</p>
                )}
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-300 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 text-sm font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting Application...' : 'Submit Admission Application'}
            </button>
          </form>
        </div>

        {/* Tracking Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {submittedApp && (
            <div className="bg-[#F1F7F3] border border-[#0F3D2E] p-6">
              <div className="flex items-center gap-2 text-[#0F3D2E] font-semibold text-sm mb-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Application Submitted</span>
              </div>
              <p className="text-xs text-[#3A4A41] mb-2">Save your tracking ID below:</p>
              <p className="font-mono-tabular text-lg font-semibold text-[#0F3D2E]">
                {submittedApp.trackingNo}
              </p>
              <p className="text-xs text-[#5B6B62] mt-2">Status: {submittedApp.status}</p>
            </div>
          )}

          <div className="bg-white border border-[#E2E7E1] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
              Track Application Status
            </h2>
            <p className="text-xs text-[#5B6B62] mb-4">
              Try sample IDs: <span className="font-mono-tabular">BWF-ADM-2026-1001</span>,{' '}
              <span className="font-mono-tabular">1002</span>, or{' '}
              <span className="font-mono-tabular">1003</span>.
            </p>
            <form onSubmit={handleTrack} className="flex gap-2">
              <input
                type="text"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="BWF-ADM-2026-XXXX"
                className="flex-1 border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-[#0F3D2E] text-white text-xs cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {trackError && <p className="mt-3 text-xs text-red-700">{trackError}</p>}
            {trackedResult && (
              <div className="mt-4 pt-4 border-t border-[#E6EBE5] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5B6B62]">Tracking ID</span>
                  <span className="font-mono-tabular font-semibold">{trackedResult.trackingNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6B62]">Applicant</span>
                  <span className="font-medium">{trackedResult.studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6B62]">Class</span>
                  <span>{trackedResult.applyingClass}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6B62]">Status</span>
                  <span className="font-semibold text-[#0F3D2E]">{trackedResult.status}</span>
                </div>
                <div className="pt-2 border-t border-[#EDF0EC]">
                  <span className="text-[#5B6B62] block">Officer Notes:</span>
                  <span className="text-[#2E3D35]">{trackedResult.reviewerNotes}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
