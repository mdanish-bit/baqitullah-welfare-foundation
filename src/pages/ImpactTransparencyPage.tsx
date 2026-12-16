import React, { useEffect, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { MediaFrame } from '../components/ui/MediaFrame.tsx';

interface TransparencyPayload {
  summary: {
    childrenSupported: number;
    studentsEnrolled: number;
    graduatedStudents: number;
    activeSponsorships: number;
    totalPkrRecorded: number;
    totalUsdRecorded: number;
    monthlyStudentSpendPkr: number;
  };
  categoryBreakdown: Array<{ category: string; count: number; totalAmount: number }>;
  reports: Array<{
    id: number;
    category: string;
    title: string;
    summary: string;
    metricOrDate: string;
    documentUrl: string;
  }>;
}

export const ImpactPage: React.FC = () => {
  const [transparency, setTransparency] = useState<TransparencyPayload | null>(null);
  const [stories, setStories] = useState<
    Array<{ id: number; category: string; title: string; summary: string; metricOrDate: string; imageUrl: string }>
  >([]);

  useEffect(() => {
    Promise.all([fetch('/api/transparency').then((r) => r.json()), fetch('/api/cms').then((r) => r.json())]).then(
      ([tJson, cJson]) => {
        setTransparency(tJson);
        setStories((cJson.items ?? []).filter((i: { sectionType: string }) => i.sectionType === 'success_story'));
      },
    );
  }, []);

  const s = transparency?.summary;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
          Verified Database Metrics & Case Studies
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
          Our Impact & Success Stories
        </h1>
        <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">
          All counts displayed below reflect live PostgreSQL records marked as demonstration data
          until official annual institutional audits are published.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white border border-[#E2E7E1] p-5">
          <p className="text-xs text-[#5B6B62]">Total Children Supported (Demo)</p>
          <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
            {s?.childrenSupported ?? '—'}
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-5">
          <p className="text-xs text-[#5B6B62]">Active Enrolled Students (Demo)</p>
          <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
            {s?.studentsEnrolled ?? '—'}
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-5">
          <p className="text-xs text-[#5B6B62]">Active Sponsorships (Demo)</p>
          <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
            {s?.activeSponsorships ?? '—'}
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-5">
          <p className="text-xs text-[#5B6B62]">Graduated Alumni (Demo)</p>
          <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
            {s?.graduatedStudents ?? '—'}
          </p>
        </div>
      </div>

      {/* Education & Health Outcomes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white border border-[#E2E7E1] p-6">
          <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
            Education Outcomes
          </h2>
          <p className="text-sm text-[#3A4A41] leading-relaxed">
            Structured K–10 instruction, STEM laboratory access, and supervised evening boarding study
            sessions support continuous grade progression and board exam readiness.
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-6">
          <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
            Health & Nutrition Outcomes
          </h2>
          <p className="text-sm text-[#3A4A41] leading-relaxed">
            Every residential student receives three daily balanced meals, seasonal pediatric and
            vision checkups, and confidential clinical monitoring by authorized medical staff.
          </p>
        </div>
      </div>

      <h2 className="font-display text-3xl font-semibold text-[#0F3D2E] mb-6">Success Stories</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stories.map((story) => (
          <article key={story.id} className="bg-white border border-[#E2E7E1] overflow-hidden flex flex-col">
            <MediaFrame src={story.imageUrl} alt={story.title} className="w-full h-56 object-cover" />
            <div className="p-6">
              <p className="text-xs text-[#8C6A16] mb-1">
                {story.category} · {story.metricOrDate}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
                {story.title}
              </h3>
              <p className="text-sm text-[#3A4A41] leading-relaxed">{story.summary}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const TransparencyPage: React.FC = () => {
  const [data, setData] = useState<TransparencyPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/transparency')
      .then((r) => r.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  const utilization = [
    { area: 'Education & Academic Instruction', share: 44 },
    { area: 'Orphan Boarding, Meals & Clothing', share: 32 },
    { area: 'Medical Care & Wellness Dispensary', share: 14 },
    { area: 'Governance, Audit & Administration', share: 10 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
          Financial Accountability
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
          Reports & Transparency Ledger
        </h1>
        <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">
          Real-time aggregation of database donation pledges and demonstration expenditure
          summaries. Official external audited financial statements will replace placeholder files
          upon statutory filing.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#5B6B62]">Loading transparency summaries...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            <div className="bg-white border border-[#E2E7E1] p-6">
              <p className="text-xs text-[#5B6B62]">Recorded PKR Receipts (Demo Ledger)</p>
              <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
                PKR {(data?.summary.totalPkrRecorded ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-white border border-[#E2E7E1] p-6">
              <p className="text-xs text-[#5B6B62]">Recorded USD Receipts (Demo Ledger)</p>
              <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
                USD {(data?.summary.totalUsdRecorded ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-white border border-[#E2E7E1] p-6">
              <p className="text-xs text-[#5B6B62]">Monthly Student Welfare Allocation (Demo)</p>
              <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#8C6A16]">
                PKR {(data?.summary.monthlyStudentSpendPkr ?? 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
            {/* Donation Summary by Category */}
            <div className="lg:col-span-7 bg-white border border-[#E2E7E1] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
                Category-Wise Contribution Ledger
              </h2>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E7E1] text-[#5B6B62]">
                    <th className="py-2.5 font-semibold">Category</th>
                    <th className="py-2.5 font-semibold text-right">Entries</th>
                    <th className="py-2.5 font-semibold text-right">Nominal Sum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF0EC]">
                  {(data?.categoryBreakdown ?? []).map((row) => (
                    <tr key={row.category}>
                      <td className="py-2.5 font-medium text-[#111C16]">{row.category}</td>
                      <td className="py-2.5 text-right font-mono-tabular">{row.count}</td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold text-[#0F3D2E]">
                        {row.totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Project-wise Fund Utilization */}
            <div className="lg:col-span-5 bg-white border border-[#E2E7E1] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
                Project-Wise Utilization Benchmark (Demo)
              </h2>
              <div className="space-y-4">
                {utilization.map((u) => (
                  <div key={u.area}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#2E3D35]">{u.area}</span>
                      <span className="font-mono-tabular font-semibold text-[#0F3D2E]">
                        {u.share}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#EDF0EC]">
                      <div className="h-2 bg-[#0F3D2E]" style={{ width: `${u.share}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Downloadable Reports */}
          <div className="bg-white border border-[#E2E7E1] p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileSpreadsheet className="w-5 h-5 text-[#0F3D2E]" />
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                Downloadable Annual & Financial Reports
              </h2>
            </div>
            <div className="divide-y divide-[#EDF0EC]">
              {(data?.reports ?? []).map((rep) => (
                <div
                  key={rep.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#8C6A16]">
                      {rep.category} · {rep.metricOrDate}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#0F3D2E]">
                      {rep.title}
                    </h3>
                    <p className="text-xs text-[#4A5A51] mt-1">{rep.summary}</p>
                  </div>
                  <a
                    href={rep.documentUrl || '/api/reports/download/annual-2026'}
                    download
                    className="px-4 py-2 text-xs font-semibold border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white transition-colors inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Summary</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
