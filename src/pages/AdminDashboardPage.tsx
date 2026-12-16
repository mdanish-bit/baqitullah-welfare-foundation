import React, { useCallback, useEffect, useState } from 'react';
import { Lock, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import type { PageId } from '../types.ts';

type AdminTab =
  | 'admissions'
  | 'orphans'
  | 'donations'
  | 'content'
  | 'contact'
  | 'rbac'
  | 'audit';

export const AdminDashboardPage: React.FC<{ onNavigate: (page: PageId) => void }> = ({
  onNavigate,
}) => {
  const { profile, loading, signIn } = useAuth();
  const [tab, setTab] = useState<AdminTab>('admissions');

  const [admissions, setAdmissions] = useState<any[]>([]);
  const [orphans, setOrphans] = useState<any[]>([]);
  const [sponsorships, setSponsorships] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const [newOrphan, setNewOrphan] = useState({
    publicAlias: '',
    fullName: '',
    dateOfBirth: '',
    gender: 'Male',
    gradeLevel: 'Grade 4',
    guardianSummary: '',
    monthlyTargetPkr: '15000',
    supportBreakdown: 'Education, Meals, Clothing & Boarding',
    progressHighlight: '',
  });

  const [newNews, setNewNews] = useState({
    itemType: 'news',
    title: '',
    summary: '',
    eventDate: new Date().toISOString().slice(0, 10),
    location: 'Main Campus',
  });

  const [newGallery, setNewGallery] = useState({
    mediaType: 'photo',
    album: 'Campus & Architecture',
    title: '',
    caption: '',
    mediaUrl: '/src/assets/images/hero_campus_sanctuary_1797429535850.jpg',
    eventDate: new Date().toISOString().slice(0, 10),
  });

  const isAdmin =
    profile && (profile.role === 'SUPER_ADMIN' || profile.role === 'ADMINISTRATOR');

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    const [adm, orp, don, msg, usr, aud] = await Promise.all([
      authFetch('/api/admin/admissions').then((r) => r.json()),
      authFetch('/api/admin/orphans').then((r) => r.json()),
      authFetch('/api/admin/donations').then((r) => r.json()),
      authFetch('/api/admin/contact').then((r) => r.json()),
      authFetch('/api/admin/users').then((r) => r.json()),
      authFetch('/api/admin/audit-logs').then((r) => r.json()),
    ]);
    setAdmissions(adm.admissions ?? []);
    setOrphans(orp.orphans ?? []);
    setSponsorships(orp.sponsorships ?? []);
    setDonations(don.donations ?? []);
    setMessages(msg.messages ?? []);
    setUsers(usr.users ?? []);
    setAvailableRoles(usr.availableRoles ?? []);
    setAuditLogs(aud.logs ?? []);
  }, [isAdmin]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-sm text-[#5B6B62]">
        Loading administration panel...
      </div>
    );
  }

  if (!profile || !isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E2E7E1] p-8 text-center">
          <Lock className="w-8 h-8 text-[#0F3D2E] mx-auto mb-3" />
          <h1 className="font-display text-3xl font-semibold text-[#0F3D2E] mb-2">
            Foundation Administration Panel
          </h1>
          <p className="text-sm text-[#4A5A51] mb-6">
            {profile
              ? `Signed in as ${profile.email} (${profile.role}). Administrator or Super Admin role required.`
              : 'Sign in with an Administrator or Super Admin account to manage institutional operations.'}
          </p>
          {!profile && (
            <button
              type="button"
              onClick={() => signIn()}
              className="px-5 py-2.5 text-xs font-semibold bg-[#0F3D2E] text-white cursor-pointer"
            >
              Sign In as Administrator
            </button>
          )}
        </div>
      </div>
    );
  }

  const updateAdmission = async (id: number, status: string, reviewerNotes: string) => {
    const res = await authFetch(`/api/admin/admissions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reviewerNotes }),
    });
    if (res.ok) {
      setNotice(`Application #${id} updated to ${status}.`);
      loadAll();
    }
  };

  const verifySponsorship = async (id: number, status: string) => {
    const res = await authFetch(`/api/admin/sponsorships/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setNotice(`Sponsorship #${id} updated to ${status}.`);
      loadAll();
    }
  };

  const verifyDonation = async (id: number, paymentStatus: string) => {
    const res = await authFetch(`/api/admin/donations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    });
    if (res.ok) {
      setNotice(`Donation receipt updated.`);
      loadAll();
    }
  };

  const updateUserRole = async (id: number, role: string) => {
    const res = await authFetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(json.error || 'Could not update role.');
      return;
    }
    setNotice(`Updated role to ${role}.`);
    loadAll();
  };

  const registerOrphan = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/orphans', {
      method: 'POST',
      body: JSON.stringify({ ...newOrphan, monthlyTargetPkr: Number(newOrphan.monthlyTargetPkr) }),
    });
    if (res.ok) {
      setNewOrphan({
        ...newOrphan,
        publicAlias: '',
        fullName: '',
        dateOfBirth: '',
        guardianSummary: '',
        progressHighlight: '',
      });
      setNotice('Orphan profile registered securely.');
      loadAll();
    }
  };

  const publishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/news', {
      method: 'POST',
      body: JSON.stringify(newNews),
    });
    if (res.ok) {
      setNewNews({ ...newNews, title: '', summary: '' });
      setNotice('News item published.');
    }
  };

  const addGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/gallery', {
      method: 'POST',
      body: JSON.stringify(newGallery),
    });
    if (res.ok) {
      setNewGallery({ ...newGallery, title: '', caption: '' });
      setNotice('Gallery entry added.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E2E7E1]">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Secure Administrative Console · {profile.role}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#0F3D2E]">
            Baqitullah Welfare Foundation — Admin Panel
          </h1>
        </div>

        {/* Direct Shortcuts to Operational Modules */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="px-3 py-1.5 text-xs border border-[#D7DDD6] bg-white hover:bg-[#F3F5F2] cursor-pointer"
          >
            Students
          </button>
          <button
            type="button"
            onClick={() => onNavigate('hostel')}
            className="px-3 py-1.5 text-xs border border-[#D7DDD6] bg-white hover:bg-[#F3F5F2] cursor-pointer"
          >
            Hostel
          </button>
          <button
            type="button"
            onClick={() => onNavigate('medical')}
            className="px-3 py-1.5 text-xs border border-[#D7DDD6] bg-white hover:bg-[#F3F5F2] cursor-pointer"
          >
            Medical
          </button>
          <button
            type="button"
            onClick={() => onNavigate('staff')}
            className="px-3 py-1.5 text-xs border border-[#D7DDD6] bg-white hover:bg-[#F3F5F2] cursor-pointer"
          >
            Staff & Payroll
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-5 p-3 bg-[#F1F7F3] border border-[#0F3D2E] text-xs text-[#0F3D2E]">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#EDF0EC] mb-6">
        {(
          [
            ['admissions', 'Admissions'],
            ['orphans', 'Orphans & Sponsors'],
            ['donations', 'Donations Ledger'],
            ['content', 'News & Gallery'],
            ['contact', 'Messages & Complaints'],
            ['rbac', 'Users & Roles'],
            ['audit', 'Audit Logs'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
              tab === key ? 'bg-white text-[#0F3D2E] shadow-sm' : 'text-[#4A5A51]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'admissions' && (
        <div className="bg-white border border-[#E2E7E1] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E1] bg-[#F9FAF8] text-[#5B6B62]">
                <th className="py-3 px-4">Tracking ID</th>
                <th className="py-3 px-4">Applicant & Guardian</th>
                <th className="py-3 px-4">Class / Category</th>
                <th className="py-3 px-4">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0EC]">
              {admissions.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0F3D2E]">
                    {a.trackingNo}
                  </td>
                  <td className="py-3 px-4">
                    <strong>{a.studentName}</strong>
                    <div className="text-[#5B6B62]">
                      Guardian: {a.guardianName} ({a.guardianPhone})
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {a.applyingClass} · {a.welfareCategory}{' '}
                    {a.boardingRequired ? '· Boarding' : ''}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={a.status}
                      onChange={(e) =>
                        updateAdmission(a.id, e.target.value, `Updated by ${profile.email}`)
                      }
                      className="border border-[#D7DDD6] px-2 py-1 bg-white"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Waitlisted">Waitlisted</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orphans' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={registerOrphan}
            className="lg:col-span-4 bg-white border border-[#E2E7E1] p-5 space-y-3 h-fit text-xs"
          >
            <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">
              Register Orphan Profile
            </h2>
            <input
              required
              placeholder="Public Alias (e.g. Student M. - Grade 3)"
              value={newOrphan.publicAlias}
              onChange={(e) => setNewOrphan({ ...newOrphan, publicAlias: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <input
              required
              placeholder="Protected Legal Full Name"
              value={newOrphan.fullName}
              onChange={(e) => setNewOrphan({ ...newOrphan, fullName: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <input
              required
              type="date"
              value={newOrphan.dateOfBirth}
              onChange={(e) => setNewOrphan({ ...newOrphan, dateOfBirth: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newOrphan.gender}
                onChange={(e) => setNewOrphan({ ...newOrphan, gender: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2 bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <input
                required
                placeholder="Grade Level"
                value={newOrphan.gradeLevel}
                onChange={(e) => setNewOrphan({ ...newOrphan, gradeLevel: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2"
              />
            </div>
            <input
              required
              placeholder="Protected Guardian Summary"
              value={newOrphan.guardianSummary}
              onChange={(e) => setNewOrphan({ ...newOrphan, guardianSummary: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <input
              required
              type="number"
              placeholder="Monthly Care Target (PKR)"
              value={newOrphan.monthlyTargetPkr}
              onChange={(e) => setNewOrphan({ ...newOrphan, monthlyTargetPkr: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 font-mono-tabular"
            />
            <input
              required
              placeholder="Academic / Welfare Highlight"
              value={newOrphan.progressHighlight}
              onChange={(e) => setNewOrphan({ ...newOrphan, progressHighlight: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <button
              type="submit"
              className="w-full py-2 font-semibold bg-[#0F3D2E] text-white cursor-pointer"
            >
              Register Protected Profile
            </button>
          </form>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-[#E2E7E1] p-5">
              <h2 className="font-display text-xl font-semibold text-[#0F3D2E] mb-3">
                Protected Orphan Registry
              </h2>
              <div className="divide-y divide-[#EDF0EC] text-xs">
                {orphans.map((o) => (
                  <div key={o.id} className="py-2.5 flex justify-between gap-4">
                    <div>
                      <span className="font-mono-tabular font-semibold text-[#0F3D2E] mr-2">
                        {o.orphanCode}
                      </span>
                      <strong>{o.fullName}</strong> ({o.publicAlias})
                      <p className="text-[#5B6B62]">Guardian: {o.guardianSummary}</p>
                    </div>
                    <span className="font-medium text-[#8C6A16]">{o.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E2E7E1] p-5">
              <h2 className="font-display text-xl font-semibold text-[#0F3D2E] mb-3">
                Sponsor Pledges Verification
              </h2>
              {sponsorships.length === 0 ? (
                <p className="text-xs text-[#5B6B62]">No sponsor pledges recorded yet.</p>
              ) : (
                <div className="divide-y divide-[#EDF0EC] text-xs">
                  {sponsorships.map((sp) => (
                    <div key={sp.id} className="py-2.5 flex justify-between items-center gap-4">
                      <div>
                        <strong>{sp.sponsorName}</strong> ({sp.sponsorEmail}) · {sp.frequency} PKR{' '}
                        {sp.amountPkr.toLocaleString()}
                      </div>
                      <select
                        value={sp.status}
                        onChange={(e) => verifySponsorship(sp.id, e.target.value)}
                        className="border border-[#D7DDD6] px-2 py-1 bg-white"
                      >
                        <option value="Pending Verification">Pending Verification</option>
                        <option value="Active">Active (Verified)</option>
                        <option value="Paused">Paused</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'donations' && (
        <div className="bg-white border border-[#E2E7E1] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E1] bg-[#F9FAF8] text-[#5B6B62]">
                <th className="py-3 px-4">Receipt</th>
                <th className="py-3 px-4">Donor</th>
                <th className="py-3 px-4">Category / Region</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0EC]">
              {donations.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0F3D2E]">
                    {d.receiptNo}
                  </td>
                  <td className="py-3 px-4">
                    <div>{d.donorName}</div>
                    <div className="text-[#5B6B62]">{d.donorEmail}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div>{d.category}</div>
                    <div className="text-[#5B6B62]">
                      {d.region} · {d.paymentMethod}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono-tabular font-semibold">
                    {d.currency} {d.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={d.paymentStatus}
                      onChange={(e) => verifyDonation(d.id, e.target.value)}
                      className="border border-[#D7DDD6] px-2 py-1 bg-white"
                    >
                      <option value="Pending Gateway Verification">Pending Gateway Verification</option>
                      <option value="Pledged · Pending Bank Verification">
                        Pledged · Pending Bank Verification
                      </option>
                      <option value="Verified & Receipted">Verified & Receipted</option>
                      <option value="Verified (Demo Ledger)">Verified (Demo Ledger)</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={publishNews} className="bg-white border border-[#E2E7E1] p-6 space-y-3 text-xs">
            <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
              Publish News / Event / Press Release
            </h2>
            <select
              value={newNews.itemType}
              onChange={(e) => setNewNews({ ...newNews, itemType: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 bg-white"
            >
              <option value="news">Latest News</option>
              <option value="upcoming_event">Upcoming Event</option>
              <option value="event_report">Event Report</option>
              <option value="press_release">Press Release</option>
            </select>
            <input
              required
              placeholder="Headline Title"
              value={newNews.title}
              onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <textarea
              required
              rows={3}
              placeholder="Summary"
              value={newNews.summary}
              onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={newNews.eventDate}
                onChange={(e) => setNewNews({ ...newNews, eventDate: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2"
              />
              <input
                placeholder="Location"
                value={newNews.location}
                onChange={(e) => setNewNews({ ...newNews, location: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2"
              />
            </div>
            <button type="submit" className="px-5 py-2 bg-[#0F3D2E] text-white font-semibold cursor-pointer">
              Publish Announcement
            </button>
          </form>

          <form onSubmit={addGallery} className="bg-white border border-[#E2E7E1] p-6 space-y-3 text-xs">
            <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
              Add Gallery Photo / Video Entry
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newGallery.mediaType}
                onChange={(e) => setNewGallery({ ...newGallery, mediaType: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2 bg-white"
              >
                <option value="photo">Photo</option>
                <option value="video">Video</option>
              </select>
              <input
                required
                placeholder="Album Name"
                value={newGallery.album}
                onChange={(e) => setNewGallery({ ...newGallery, album: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2"
              />
            </div>
            <input
              required
              placeholder="Title"
              value={newGallery.title}
              onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <input
              required
              placeholder="Caption"
              value={newGallery.caption}
              onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2"
            />
            <input
              required
              placeholder="Asset Image Path"
              value={newGallery.mediaUrl}
              onChange={(e) => setNewGallery({ ...newGallery, mediaUrl: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 font-mono-tabular"
            />
            <button type="submit" className="px-5 py-2 bg-[#0F3D2E] text-white font-semibold cursor-pointer">
              Add to Gallery
            </button>
          </form>
        </div>
      )}

      {tab === 'contact' && (
        <div className="bg-white border border-[#E2E7E1] divide-y divide-[#EDF0EC] text-xs">
          {messages.length === 0 ? (
            <p className="p-6 text-[#5B6B62]">No messages or complaints submitted yet.</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[#8C6A16] font-semibold">
                    {m.submissionType} · {m.status}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">{m.subject}</h3>
                  <p className="text-[#3A4A41] mt-1">{m.message}</p>
                  <p className="text-[#5B6B62] mt-1">
                    From: {m.senderName} ({m.senderEmail})
                  </p>
                </div>
                <select
                  value={m.status}
                  onChange={async (e) => {
                    await authFetch(`/api/admin/contact/${m.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: e.target.value }),
                    });
                    loadAll();
                  }}
                  className="border border-[#D7DDD6] px-2 py-1 bg-white shrink-0"
                >
                  <option value="Received">Received</option>
                  <option value="In Review">In Review</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'rbac' && (
        <div className="bg-white border border-[#E2E7E1] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E1] bg-[#F9FAF8] text-[#5B6B62]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Assigned Role (RBAC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0EC]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-semibold">{u.fullName || 'Foundation Member'}</td>
                  <td className="py-3 px-4 font-mono-tabular">{u.email}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u.id, e.target.value)}
                      className="border border-[#D7DDD6] px-2 py-1 bg-white font-mono-tabular"
                    >
                      {availableRoles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-[#E2E7E1] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E1] bg-[#F9FAF8] text-[#5B6B62]">
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0EC]">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 px-4">
                    <div>{log.actorEmail}</div>
                    <div className="font-mono-tabular text-[#8C6A16]">{log.actorRole}</div>
                  </td>
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0F3D2E]">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular">{log.targetEntity}</td>
                  <td className="py-3 px-4">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
