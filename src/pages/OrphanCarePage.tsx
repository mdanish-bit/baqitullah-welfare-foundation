import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import type { PageId } from '../types.ts';

interface PublicOrphan {
  id: number;
  orphanCode: string;
  publicAlias: string;
  gender: string;
  gradeLevel: string;
  monthlyTargetPkr: number;
  supportBreakdown: string;
  status: string;
  medicalSummaryPublic: string;
  progressHighlight: string;
  isDemo: boolean;
}

export const OrphanCarePage: React.FC<{ onNavigate: (page: PageId) => void }> = ({
  onNavigate,
}) => {
  const { profile, signIn } = useAuth();
  const [orphans, setOrphans] = useState<PublicOrphan[]>([]);
  const [filter, setFilter] = useState<'All' | 'Available' | 'Sponsored'>('All');
  const [selectedOrphan, setSelectedOrphan] = useState<PublicOrphan | null>(null);
  const [frequency, setFrequency] = useState<'Monthly' | 'One-Time'>('Monthly');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer (IBFT)');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orphans/public')
      .then((r) => r.json())
      .then((json) => setOrphans(json.orphans ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = orphans.filter((o) => filter === 'All' || o.status === filter);

  const handleSponsorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrphan) return;
    setFeedback(null);

    if (!profile) {
      await signIn();
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch('/api/sponsorships', {
        method: 'POST',
        body: JSON.stringify({
          orphanId: selectedOrphan.id,
          frequency,
          amountPkr: selectedOrphan.monthlyTargetPkr,
          paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit sponsorship pledge.');
      setFeedback({
        type: 'success',
        text: `Sponsorship pledge recorded (Receipt ${json.receiptNo}). Once verified by our finance desk, full authorized progress reports will appear in your Donor Dashboard.`,
      });
      setSelectedOrphan(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit sponsorship.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
            Orphan Care & Sponsorship System
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
            Sponsor a Child&apos;s Education, Boarding, and Wellbeing
          </h1>
          <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">
            Every orphan child receives a unique institutional ID covering tuition, nutritious meals,
            clothing, boarding, and preventive medical care. All profiles displayed below are
            privacy-protected demo profiles.
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-[#EDF0EC] self-start">
          {(['All', 'Available', 'Sponsored'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                filter === tab ? 'bg-white text-[#0F3D2E] shadow-sm' : 'text-[#4A5A51]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Child Privacy Protection Notice */}
      <div className="mb-8 p-4 bg-white border border-[#E2E7E1] flex items-start gap-3">
        <Lock className="w-5 h-5 text-[#0F3D2E] shrink-0 mt-0.5" />
        <p className="text-xs text-[#3A4A41] leading-relaxed">
          <strong className="text-[#0F3D2E]">Child Safeguarding & Privacy Protection:</strong>{' '}
          Full legal names, dates of birth, guardian addresses, and clinical medical histories are
          never published on public pages. Only verified active sponsors and authorized staff may
          access detailed progress reports via the{' '}
          <button
            type="button"
            onClick={() => onNavigate('donor-dashboard')}
            className="underline text-[#0F3D2E] font-medium cursor-pointer"
          >
            Donor Dashboard
          </button>
          .
        </p>
      </div>

      {feedback && (
        <div
          className={`mb-6 p-4 border text-sm ${
            feedback.type === 'success'
              ? 'bg-[#F1F7F3] border-[#0F3D2E] text-[#0F3D2E]'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#5B6B62]">Loading child sponsorship directory...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((child) => (
            <article key={child.id} className="bg-white border border-[#E2E7E1] p-6 flex flex-col">
              <div className="flex items-center justify-between text-xs text-[#5B6B62] mb-2">
                <span className="font-mono-tabular font-semibold text-[#0F3D2E]">
                  {child.orphanCode}
                </span>
                <span>
                  {child.gender} · {child.gradeLevel}
                </span>
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                {child.publicAlias}
              </h2>
              <p className="text-xs text-[#8C6A16] mt-1">
                Status: <strong>{child.status}</strong> {child.isDemo ? '· Demo Profile' : ''}
              </p>

              <dl className="mt-4 pt-4 border-t border-[#EDF0EC] space-y-2 text-xs text-[#3A4A41] flex-1">
                <div>
                  <dt className="text-[#697870]">Care Coverage</dt>
                  <dd className="font-medium text-[#111C16]">{child.supportBreakdown}</dd>
                </div>
                <div>
                  <dt className="text-[#697870]">Health Status (Summary)</dt>
                  <dd>{child.medicalSummaryPublic}</dd>
                </div>
                <div>
                  <dt className="text-[#697870]">Academic Highlight</dt>
                  <dd>{child.progressHighlight}</dd>
                </div>
              </dl>

              <div className="mt-5 pt-4 border-t border-[#EDF0EC] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#697870]">Monthly Care Cost</p>
                  <p className="font-mono-tabular text-base font-semibold text-[#0F3D2E]">
                    PKR {child.monthlyTargetPkr.toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrphan(child)}
                  className="px-4 py-2 text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer whitespace-nowrap"
                >
                  {child.status === 'Sponsored' ? 'Co-Sponsor / Support' : 'Sponsor Child'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Sponsorship Pledge Modal */}
      {selectedOrphan && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E7E1] max-w-lg w-full p-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6EBE5]">
              <div>
                <p className="font-mono-tabular text-xs text-[#8C6A16]">
                  {selectedOrphan.orphanCode}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                  Sponsorship Pledge: {selectedOrphan.publicAlias}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrphan(null)}
                className="text-xs text-[#5B6B62] hover:text-[#111C16] cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSponsorSubmit} className="mt-5 space-y-4">
              {!profile && (
                <div className="p-3 bg-[#FAF6EC] border border-[#E5D3A3] text-xs text-[#5B4510]">
                  Please sign in with your Donor account to link this sponsorship and receive
                  authorized progress reports.
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1.5">
                  Sponsorship Frequency
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Monthly', 'One-Time'] as const).map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setFrequency(freq)}
                      className={`py-2 text-xs font-semibold border cursor-pointer ${
                        frequency === freq
                          ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                          : 'bg-white text-[#2E3D35] border-[#D7DDD6]'
                      }`}
                    >
                      {freq} (PKR {selectedOrphan.monthlyTargetPkr.toLocaleString()})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1.5">
                  Preferred Payment Channel
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm bg-white"
                >
                  <option value="Bank Transfer (IBFT)">Bank Transfer (IBFT)</option>
                  <option value="JazzCash / Easypaisa">JazzCash / Easypaisa</option>
                  <option value="International Wire / SWIFT">International Wire / SWIFT</option>
                  <option value="Online Card Gateway (Pending Live Integration)">
                    Online Card Gateway (Pending Live Integration)
                  </option>
                </select>
              </div>

              <div className="p-3 bg-[#F9FAF8] border border-[#E2E7E1] flex items-start gap-2 text-xs text-[#4A5A51]">
                <ShieldCheck className="w-4 h-4 text-[#0F3D2E] shrink-0 mt-0.5" />
                <span>
                  Payment status remains <strong>Pending Verification</strong> until confirmed by
                  your bank transfer or live payment gateway integration.
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrphan(null)}
                  className="px-4 py-2 text-xs font-medium border border-[#D7DDD6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer disabled:opacity-60"
                >
                  {!profile
                    ? 'Sign In & Continue'
                    : submitting
                      ? 'Recording...'
                      : 'Record Sponsorship Pledge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
