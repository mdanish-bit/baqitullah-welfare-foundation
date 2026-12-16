import React, { useCallback, useEffect, useState } from 'react';
import { HeartHandshake, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import type { PageId } from '../types.ts';

interface DonorData {
  donations: Array<{
    id: number;
    receiptNo: string;
    category: string;
    amount: number;
    currency: string;
    paymentMethod: string;
    paymentStatus: string;
    recurring: boolean;
    createdAt: string;
  }>;
  sponsorships: Array<{
    id: number;
    orphanId: number;
    orphanCode: string;
    publicAlias: string;
    gradeLevel: string;
    frequency: string;
    amountPkr: number;
    status: string;
    nextBillingDate: string;
  }>;
  progressReports: Array<{
    id: number;
    orphanId: number;
    reportPeriod: string;
    academicNote: string;
    healthNote: string;
    welfareNote: string;
  }>;
}

export const DonorDashboardPage: React.FC<{ onNavigate: (page: PageId) => void }> = ({
  onNavigate,
}) => {
  const { profile, loading, signIn, signOutUser, refreshProfile } = useAuth();
  const [data, setData] = useState<DonorData | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!profile) return;
    const res = await authFetch('/api/donor/dashboard');
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  }, [profile]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
      setCountry(profile.country);
      loadDashboard();
    }
  }, [profile, loadDashboard]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    const res = await authFetch('/api/me', {
      method: 'PATCH',
      body: JSON.stringify({ fullName, phone, country }),
    });
    if (res.ok) {
      await refreshProfile();
      setSavedMsg('Profile updated.');
    }
  };

  const toggleSponsorship = async (id: number, currentStatus: string) => {
    const next = currentStatus === 'Active' ? 'Paused' : 'Active';
    const res = await authFetch(`/api/sponsorships/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) loadDashboard();
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-sm text-[#5B6B62]">
        Loading donor portal...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E2E7E1] p-8 sm:p-10 text-center">
          <UserCheck className="w-10 h-10 text-[#0F3D2E] mx-auto mb-3" />
          <h1 className="font-display text-4xl font-semibold text-[#0F3D2E] mb-3">
            Donor & Sponsor Dashboard
          </h1>
          <p className="text-sm text-[#3A4A41] max-w-lg mx-auto mb-6 leading-relaxed">
            Register or sign in securely with Google to manage your donor profile, view official
            receipts, monitor recurring pledges, and access authorized progress reports for children
            you sponsor.
          </p>
          <button
            type="button"
            onClick={() => signIn()}
            className="px-6 py-3 text-sm font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer"
          >
            Sign In / Register as Donor
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E2E7E1]">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
            Authenticated Donor Account
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#0F3D2E]">
            Welcome, {profile.fullName || profile.email}
          </h1>
          <p className="text-xs text-[#5B6B62] mt-1">
            {profile.email} · Role: <span className="font-mono-tabular">{profile.role}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(profile.role === 'SUPER_ADMIN' || profile.role === 'ADMINISTRATOR') && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-4 py-2 text-xs font-semibold bg-[#B88A1E] text-white cursor-pointer"
            >
              Open Admin Panel
            </button>
          )}
          <button
            type="button"
            onClick={signOutUser}
            className="px-4 py-2 text-xs font-medium border border-[#D7DDD6] text-[#111C16] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Form */}
        <div className="lg:col-span-4 bg-white border border-[#E2E7E1] p-6 h-fit">
          <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
            Personal Profile
          </h2>
          <form onSubmit={handleProfileSave} className="space-y-3">
            <div>
              <label className="block text-xs text-[#5B6B62] mb-1">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5B6B62] mb-1">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5B6B62] mb-1">Country / Region</label>
              <input
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
              />
            </div>
            {savedMsg && <p className="text-xs text-[#0F3D2E] font-medium">{savedMsg}</p>}
            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold bg-[#0F3D2E] text-white cursor-pointer"
            >
              Update Profile
            </button>
          </form>
        </div>

        {/* Sponsorships & Progress + Donations */}
        <div className="lg:col-span-8 space-y-8">
          {/* Active Sponsorships */}
          <div className="bg-white border border-[#E2E7E1] p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-[#0F3D2E]" />
                <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                  Your Orphan Sponsorships
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('orphans')}
                className="text-xs font-semibold text-[#0F3D2E] hover:underline cursor-pointer"
              >
                Sponsor Another Child
              </button>
            </div>

            {!data || data.sponsorships.length === 0 ? (
              <p className="text-xs text-[#5B6B62]">
                No orphan sponsorships linked to your account yet.
              </p>
            ) : (
              <div className="divide-y divide-[#EDF0EC]">
                {data.sponsorships.map((sp) => (
                  <div key={sp.id} className="py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="font-mono-tabular font-semibold text-[#0F3D2E] mr-2">
                        {sp.orphanCode}
                      </span>
                      <strong>{sp.publicAlias}</strong> · {sp.gradeLevel}
                      <p className="text-[#5B6B62] mt-0.5">
                        {sp.frequency} · PKR {sp.amountPkr.toLocaleString()} · Status:{' '}
                        <strong>{sp.status}</strong>
                      </p>
                    </div>
                    {(sp.status === 'Active' || sp.status === 'Paused') && (
                      <button
                        type="button"
                        onClick={() => toggleSponsorship(sp.id, sp.status)}
                        className="px-3 py-1.5 border border-[#D7DDD6] text-xs font-medium cursor-pointer"
                      >
                        {sp.status === 'Active' ? 'Pause Recurring' : 'Resume Recurring'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Authorized Progress Reports */}
            {data && data.progressReports.length > 0 && (
              <div className="mt-6 pt-5 border-t border-[#E6EBE5]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E] mb-3">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authorized Child Progress Reports</span>
                </div>
                <div className="space-y-3">
                  {data.progressReports.map((rep) => (
                    <div key={rep.id} className="p-4 bg-[#F9FAF8] border border-[#E2E7E1] text-xs space-y-1">
                      <p className="font-semibold text-[#8C6A16]">{rep.reportPeriod}</p>
                      <p>
                        <strong>Academics:</strong> {rep.academicNote}
                      </p>
                      <p>
                        <strong>Health:</strong> {rep.healthNote}
                      </p>
                      <p>
                        <strong>Welfare:</strong> {rep.welfareNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Donation History & Receipts */}
          <div className="bg-white border border-[#E2E7E1] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                Donation History & Receipts
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('donate')}
                className="text-xs font-semibold text-[#0F3D2E] hover:underline cursor-pointer"
              >
                New Contribution
              </button>
            </div>
            {!data || data.donations.length === 0 ? (
              <p className="text-xs text-[#5B6B62]">
                No contributions recorded under this account yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E7E1] text-[#5B6B62]">
                      <th className="py-2 pr-4 font-semibold">Receipt</th>
                      <th className="py-2 pr-4 font-semibold">Category</th>
                      <th className="py-2 pr-4 font-semibold">Amount</th>
                      <th className="py-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF0EC]">
                    {data.donations.map((d) => (
                      <tr key={d.id}>
                        <td className="py-2.5 pr-4 font-mono-tabular font-semibold text-[#0F3D2E]">
                          {d.receiptNo}
                        </td>
                        <td className="py-2.5 pr-4">
                          {d.category} {d.recurring ? '· Recurring' : ''}
                        </td>
                        <td className="py-2.5 pr-4 font-mono-tabular">
                          {d.currency} {d.amount.toLocaleString()}
                        </td>
                        <td className="py-2.5 text-[#8C6A16]">{d.paymentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
