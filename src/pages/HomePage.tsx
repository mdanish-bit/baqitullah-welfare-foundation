import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, HeartHandshake, ShieldCheck, Stethoscope } from 'lucide-react';
import { MediaFrame } from '../components/ui/MediaFrame.tsx';
import type { PageId } from '../types.ts';

interface OverviewData {
  stats: {
    childrenSupported: number;
    studentsEnrolled: number;
    activeSponsorships: number;
    donationsRecorded: number;
  };
  featuredActivities: Array<{
    id: number;
    category: string;
    title: string;
    summary: string;
    metricOrDate: string;
    imageUrl: string;
  }>;
  successStories: Array<{
    id: number;
    category: string;
    title: string;
    summary: string;
    metricOrDate: string;
    imageUrl: string;
  }>;
  latestNews: Array<{
    id: number;
    itemType: string;
    title: string;
    summary: string;
    eventDate: string;
    location: string;
  }>;
}

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/overview')
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load foundation overview.');
        return res.json();
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Load error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E2E7E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-3">
                Humanitarian Care · Education · Institutional Stewardship
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0F3D2E] leading-[1.12] [text-wrap:balance]">
                Dignified Education, Orphan Care, and Community Welfare
              </h1>
              <p className="mt-5 text-base text-[#3A4A41] leading-relaxed max-w-xl">
                Baqitullah Welfare Foundation provides structured K–10 education, safe residential
                boarding, nutritious daily meals, and preventive healthcare to orphaned and
                deserving children under transparent community governance.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('donate')}
                  className="px-6 py-3 text-sm font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Donate Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="px-6 py-3 text-sm font-semibold border border-[#B88A1E] text-[#0F3D2E] hover:bg-[#FAF6EC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Apply for Admission
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('orphans')}
                  className="px-4 py-3 text-sm font-medium text-[#0F3D2E] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Sponsor an Orphan
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] border border-[#E2E7E1] overflow-hidden bg-[#F1F4F0]">
                <MediaFrame
                  src="/src/assets/images/hero_campus_sanctuary_1797429535850.jpg"
                  alt="Baqitullah Welfare Foundation educational courtyard"
                  className="w-full h-full object-cover min-h-[320px]"
                  fallbackTitle="Baqitullah Welfare Campus"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Verified Demo KPI Strip Below Hero Split */}
          <div className="mt-10 pt-8 border-t border-[#E6EBE5]">
            {error && (
              <p className="text-sm text-red-700 mb-4">{error}</p>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-4 bg-[#F9FAF8] border border-[#E2E7E1]">
                <p className="text-xs text-[#5B6B62]">Orphan Profiles Registered (Demo)</p>
                <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
                  {loading ? '—' : data?.stats.childrenSupported ?? 0}
                </p>
              </div>
              <div className="p-4 bg-[#F9FAF8] border border-[#E2E7E1]">
                <p className="text-xs text-[#5B6B62]">Active Enrolled Students (Demo)</p>
                <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
                  {loading ? '—' : data?.stats.studentsEnrolled ?? 0}
                </p>
              </div>
              <div className="p-4 bg-[#F9FAF8] border border-[#E2E7E1]">
                <p className="text-xs text-[#5B6B62]">Active Sponsorships (Demo)</p>
                <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
                  {loading ? '—' : data?.stats.activeSponsorships ?? 0}
                </p>
              </div>
              <div className="p-4 bg-[#F9FAF8] border border-[#E2E7E1]">
                <p className="text-xs text-[#5B6B62]">Recorded Ledger Receipts (Demo)</p>
                <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F3D2E]">
                  {loading ? '—' : data?.stats.donationsRecorded ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Objectives */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
              Institutional Mandate
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#0F3D2E]">
              Mission, Vision, and Core Objectives
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="text-sm font-medium text-[#0F3D2E] hover:underline underline-offset-4 cursor-pointer self-start md:self-auto"
          >
            Read Full Foundation Overview
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E2E7E1] p-6">
            <h3 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">Our Mission</h3>
            <p className="text-sm text-[#3A4A41] leading-relaxed">
              To safeguard orphaned and vulnerable children through holistic education, dignified
              residential boarding, nutrition, and healthcare—guided by strict financial
              accountability.
            </p>
          </div>
          <div className="bg-white border border-[#E2E7E1] p-6">
            <h3 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">Our Vision</h3>
            <p className="text-sm text-[#3A4A41] leading-relaxed">
              A compassionate, self-reliant community where every child regardless of family loss or
              economic hardship attains moral character, scientific literacy, and higher opportunity.
            </p>
          </div>
          <div className="bg-white border border-[#E2E7E1] p-6">
            <h3 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
              Core Objectives
            </h3>
            <ul className="text-sm text-[#3A4A41] space-y-1.5 leading-relaxed">
              <li>Free K–10 formal education & STEM laboratories</li>
              <li>Safe residential hostel wings & nutritious meals</li>
              <li>Preventive pediatric clinics & medical records</li>
              <li>Segregated Zakat, Khums, Sadaqat & public ledgers</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Orphan Care & Student Welfare Split */}
      <section className="bg-white border-y border-[#E2E7E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="border border-[#E2E7E1] overflow-hidden flex flex-col">
            <MediaFrame
              src="/src/assets/images/orphan_care_learning_1797429559197.jpg"
              alt="Students reading together in library"
              className="w-full h-64 object-cover"
            />
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#8C6A16] mb-2">
                  <HeartHandshake className="w-4 h-4" />
                  <span>Orphan Care & Sponsorship</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
                  Privacy-First Child Sponsorship
                </h3>
                <p className="text-sm text-[#3A4A41] leading-relaxed">
                  Every child is assigned a unique institutional ID with full protection of personal
                  identity. Verified sponsors receive authorized quarterly academic and wellness
                  progress updates inside their Donor Dashboard.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('orphans')}
                  className="px-4 py-2 text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer"
                >
                  Explore Sponsorship Profiles
                </button>
              </div>
            </div>
          </div>

          <div className="border border-[#E2E7E1] overflow-hidden flex flex-col">
            <MediaFrame
              src="/src/assets/images/education_science_lab_1797429537150.jpg"
              alt="Science and computer laboratory"
              className="w-full h-64 object-cover"
            />
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#8C6A16] mb-2">
                  <BookOpen className="w-4 h-4" />
                  <span>Education & Student Welfare</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
                  Structured Academics, Boarding & Healthcare
                </h3>
                <p className="text-sm text-[#3A4A41] leading-relaxed">
                  From online admission tracking and science laboratories to supervised hostel
                  wings and on-campus medical care, every student receives integrated support
                  tracked by dedicated faculty and wardens.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="px-4 py-2 text-xs font-semibold border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#F3F6F3] cursor-pointer"
                >
                  Apply Online
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('facilities')}
                  className="px-4 py-2 text-xs font-medium text-[#3A4A41] hover:text-[#0F3D2E] cursor-pointer"
                >
                  View Campus Facilities
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Activities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
              Active Programs
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#0F3D2E]">
              Featured Activities & Welfare Projects
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('activities')}
            className="text-sm font-medium text-[#0F3D2E] hover:underline underline-offset-4 cursor-pointer"
          >
            View All Activities
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(data?.featuredActivities ?? []).map((act) => (
            <article key={act.id} className="bg-white border border-[#E2E7E1] flex flex-col">
              <MediaFrame src={act.imageUrl} alt={act.title} className="w-full h-40 object-cover" />
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-[#8C6A16] mb-1">{act.category}</p>
                <h3 className="font-display text-xl font-semibold text-[#0F3D2E] mb-2 leading-snug">
                  {act.title}
                </h3>
                <p className="text-xs text-[#4A5A51] leading-relaxed flex-1">{act.summary}</p>
                <p className="mt-3 pt-3 border-t border-[#EDF0EC] text-[11px] text-[#697870]">
                  {act.metricOrDate}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Latest News & Success Stories */}
      <section className="bg-white border-t border-[#E2E7E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between mb-6">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
                  Updates & Announcements
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#0F3D2E]">
                  Latest News & Events
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="text-sm font-medium text-[#0F3D2E] hover:underline underline-offset-4 cursor-pointer"
              >
                All News
              </button>
            </div>
            <div className="divide-y divide-[#E6EBE5] border border-[#E2E7E1] bg-[#F9FAF8]">
              {(data?.latestNews ?? []).map((item) => (
                <div key={item.id} className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#697870] mb-1">
                    <span className="font-mono-tabular">{item.eventDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{item.itemType.replace('_', ' ')}</span>
                    {item.location ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.location}</span>
                      </>
                    ) : null}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#0F3D2E]">{item.title}</h3>
                  <p className="mt-1 text-sm text-[#3A4A41] leading-relaxed">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-end justify-between mb-6">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
                  Verified Outcomes
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#0F3D2E]">
                  Success Stories
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('impact')}
                className="text-sm font-medium text-[#0F3D2E] hover:underline underline-offset-4 cursor-pointer"
              >
                Full Impact
              </button>
            </div>
            <div className="space-y-4">
              {(data?.successStories ?? []).map((story) => (
                <div key={story.id} className="border border-[#E2E7E1] p-5 bg-white">
                  <p className="text-xs text-[#8C6A16] mb-1">
                    {story.category} · {story.metricOrDate}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#0F3D2E] mb-2">
                    {story.title}
                  </h3>
                  <p className="text-sm text-[#3A4A41] leading-relaxed">{story.summary}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 p-5 bg-[#0F3D2E] text-white flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#DCE6E0]">
                <strong className="text-white block mb-1">
                  Financial & Safeguarding Commitment
                </strong>
                All religious funds (Zakat, Khums, Sadaqat, Nadhr, Kaffarah, Radd al-Mazalim) are
                segregated on our institutional ledger. Explore audited summaries on the{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('transparency')}
                  className="underline text-[#D4AF37] cursor-pointer"
                >
                  Transparency Portal
                </button>
                .
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
