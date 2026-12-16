import React, { useEffect, useState } from 'react';
import { Building2, FileText, ShieldCheck, Users } from 'lucide-react';
import { MediaFrame } from '../components/ui/MediaFrame.tsx';
import type { PageId } from '../types.ts';

export const AboutPage: React.FC<{ onNavigate: (page: PageId) => void }> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
          About the Foundation
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0F3D2E] [text-wrap:balance]">
          Serving Orphans, Scholars, and Families with Institutional Integrity
        </h1>
        <p className="mt-4 text-base text-[#3A4A41] leading-relaxed">
          Baqitullah Welfare Foundation operates as a non-profit humanitarian, educational, and
          residential care institution. Our mandate integrates modern formal schooling, safe
          hostel accommodation, preventive healthcare, and transparent Shariah-compliant fund
          stewardship.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
        <div className="lg:col-span-7 border border-[#E2E7E1] overflow-hidden bg-white">
          <MediaFrame
            src="/src/assets/images/hero_campus_sanctuary_1797429535850.jpg"
            alt="Baqitullah Welfare Foundation campus grounds"
            className="w-full h-full min-h-[300px] object-cover"
          />
        </div>
        <div className="lg:col-span-5 bg-white border border-[#E2E7E1] p-7 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
              Institutional Profile (Placeholders Pending Official Filing)
            </h2>
            <dl className="divide-y divide-[#EAEFEA] text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5B6B62]">Legal Name</dt>
                <dd className="font-medium text-[#0F3D2E] text-right">
                  Baqitullah Welfare Foundation
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5B6B62]">Registration No.</dt>
                <dd className="font-mono-tabular text-[#3A4A41] text-right">[Pending Official Reg.]</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5B6B62]">Campus Location</dt>
                <dd className="text-[#3A4A41] text-right">[Placeholder Campus Address]</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5B6B62]">Core Divisions</dt>
                <dd className="text-[#3A4A41] text-right">
                  Orphan Care, K–10 School, Hostel, Clinic
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5B6B62]">Governance Model</dt>
                <dd className="text-[#3A4A41] text-right">
                  General Body, Board & Shariah Advisory
                </dd>
              </div>
            </dl>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('governance')}
              className="px-4 py-2 text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer"
            >
              View Governance Structure
            </button>
            <button
              type="button"
              onClick={() => onNavigate('transparency')}
              className="px-4 py-2 text-xs font-semibold border border-[#B88A1E] text-[#0F3D2E] hover:bg-[#FAF6EC] cursor-pointer"
            >
              Financial Transparency
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E2E7E1] p-6">
          <Building2 className="w-6 h-6 text-[#0F3D2E] mb-3" />
          <h3 className="font-display text-xl font-semibold text-[#0F3D2E] mb-2">
            Holistic Child Welfare
          </h3>
          <p className="text-sm text-[#3A4A41] leading-relaxed">
            Every residential and day scholar receives structured academic instruction, uniforms,
            books, nutritious dining, and routine wellness checks without discrimination.
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-6">
          <ShieldCheck className="w-6 h-6 text-[#0F3D2E] mb-3" />
          <h3 className="font-display text-xl font-semibold text-[#0F3D2E] mb-2">
            Child Privacy & Safeguarding
          </h3>
          <p className="text-sm text-[#3A4A41] leading-relaxed">
            Children&apos;s legal identities, guardian information, and medical histories are
            never exposed publicly. Only authorized medical staff, wardens, and verified sponsors
            access permitted records.
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-6">
          <Users className="w-6 h-6 text-[#0F3D2E] mb-3" />
          <h3 className="font-display text-xl font-semibold text-[#0F3D2E] mb-2">
            Segregated Philanthropic Accounting
          </h3>
          <p className="text-sm text-[#3A4A41] leading-relaxed">
            Religious dues—including Khums, Zakat, Sadaqat, Nadhr, Kaffarah, and Radd
            al-Mazalim—are tracked separately from general public donations under Advisory Board
            oversight.
          </p>
        </div>
      </div>
    </div>
  );
};

interface GovernanceData {
  members: Array<{
    id: number;
    fullName: string;
    bodyGroup: string;
    title: string;
    tenure: string;
    bio: string;
  }>;
  meetings: Array<{
    id: number;
    title: string;
    meetingDate: string;
    bodyGroup: string;
    status: string;
    summary: string;
    policyDocName: string;
  }>;
}

export const GovernancePage: React.FC = () => {
  const [data, setData] = useState<GovernanceData | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/governance')
      .then((r) => r.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  const bodyGroups = [
    'All',
    'General Body',
    'Board of Directors',
    'Executive Committee',
    'Office Bearers',
    'Advisory Board',
  ];

  const filteredMembers = (data?.members ?? []).filter(
    (m) => selectedGroup === 'All' || m.bodyGroup === selectedGroup,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
          Institutional Oversight
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
          General Body & Governance
        </h1>
        <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">
          Baqitullah Welfare Foundation is governed by a multi-tier assembly ensuring fiduciary
          integrity, Shariah compliance, and child safeguarding. Names marked [Placeholder] await
          official statutory publication.
        </p>
      </div>

      {/* Organizational Structure Diagram */}
      <div className="bg-white border border-[#E2E7E1] p-6 mb-10">
        <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
          Organizational Structure
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-center">
          {[
            { name: 'General Body', desc: 'Supreme Oversight & Ratification' },
            { name: 'Board of Directors', desc: 'Policy & Fiduciary Trusteeship' },
            { name: 'Advisory Board', desc: 'Shariah, Medical & Academic Counsel' },
            { name: 'Executive Committee', desc: 'Operational Supervision' },
            { name: 'Office Bearers & Heads', desc: 'School, Hostel, Clinic, Finance' },
          ].map((tier, idx) => (
            <div key={tier.name} className="p-4 bg-[#F9FAF8] border border-[#E2E7E1]">
              <p className="font-mono-tabular text-xs text-[#8C6A16] mb-1">0{idx + 1}</p>
              <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">{tier.name}</h3>
              <p className="text-xs text-[#4A5A51] mt-1">{tier.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#EDF0EC] mb-6">
        {bodyGroups.map((group) => (
          <button
            key={group}
            type="button"
            onClick={() => setSelectedGroup(group)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              selectedGroup === group
                ? 'bg-white text-[#0F3D2E] shadow-sm'
                : 'text-[#4A5A51] hover:text-[#0F3D2E]'
            }`}
          >
            {group}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-[#5B6B62]">Loading governance directory...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredMembers.map((member) => (
            <div key={member.id} className="bg-white border border-[#E2E7E1] p-6">
              <p className="text-xs text-[#8C6A16] mb-1">
                {member.bodyGroup} · {member.tenure}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                {member.fullName}
              </h3>
              <p className="text-sm font-medium text-[#2E3D35] mt-1">{member.title}</p>
              <p className="mt-3 text-xs text-[#4A5A51] leading-relaxed">{member.bio}</p>
            </div>
          ))}
        </div>
      )}

      {/* Meetings, Minutes & Governance Documents */}
      <div className="bg-white border border-[#E2E7E1] p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-[#0F3D2E]" />
          <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
            Meeting Schedules, Minutes & Policy Documents
          </h2>
        </div>
        <div className="divide-y divide-[#E6EBE5]">
          {(data?.meetings ?? []).map((mtg) => (
            <div key={mtg.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B6B62]">
                  <span className="font-mono-tabular">{mtg.meetingDate}</span> · {mtg.bodyGroup} ·{' '}
                  <span className="font-semibold text-[#0F3D2E]">{mtg.status}</span>
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0F3D2E] mt-1">
                  {mtg.title}
                </h3>
                <p className="text-sm text-[#3A4A41] mt-1">{mtg.summary}</p>
              </div>
              {mtg.policyDocName ? (
                <div className="shrink-0 text-xs font-mono-tabular text-[#8C6A16] border border-[#E2E7E1] px-3 py-2 bg-[#F9FAF8]">
                  {mtg.policyDocName}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
