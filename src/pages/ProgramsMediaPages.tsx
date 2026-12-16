import React, { useEffect, useState } from 'react';
import { Calendar, PlayCircle } from 'lucide-react';
import { MediaFrame } from '../components/ui/MediaFrame.tsx';

interface CmsItem {
  id: number;
  sectionType: string;
  category: string;
  title: string;
  summary: string;
  metricOrDate: string;
  imageUrl: string;
  isDemo: boolean;
}

const CmsGridSection: React.FC<{
  kicker: string;
  title: string;
  subtitle: string;
  sectionType: 'activity' | 'facility' | 'future_plan';
}> = ({ kicker, title, subtitle, sectionType }) => {
  const [items, setItems] = useState<CmsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/cms')
      .then((r) => r.json())
      .then((json) =>
        setItems((json.items ?? []).filter((i: CmsItem) => i.sectionType === sectionType)),
      )
      .finally(() => setLoading(false));
  }, [sectionType]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">{kicker}</p>
        <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">{title}</h1>
        <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">{subtitle}</p>
      </div>

      {loading ? (
        <p className="text-sm text-[#5B6B62]">Loading entries...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <article key={item.id} className="bg-white border border-[#E2E7E1] flex flex-col">
              {item.imageUrl ? (
                <MediaFrame
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-48 object-cover"
                />
              ) : null}
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs text-[#8C6A16] mb-1">{item.category}</p>
                <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
                  {item.title}
                </h2>
                <p className="text-sm text-[#3A4A41] leading-relaxed flex-1">{item.summary}</p>
                {item.metricOrDate && (
                  <p className="mt-4 pt-3 border-t border-[#EDF0EC] text-xs text-[#697870]">
                    {item.metricOrDate}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const ActivitiesPage: React.FC = () => (
  <CmsGridSection
    kicker="Humanitarian & Educational Initiatives"
    title="Our Activities & Projects"
    subtitle="Core programs spanning K–10 formal education, preventive medical camps, orphan sponsorship, youth skill development, community ration drives, and guardian seminars."
    sectionType="activity"
  />
);

export const FacilitiesPage: React.FC = () => (
  <CmsGridSection
    kicker="Campus Infrastructure"
    title="Our Facilities"
    subtitle="Purpose-built classrooms, residential hostel wings, hygienic dining hall, medical dispensary, computer & science laboratories, library, sports courtyard, and student transport."
    sectionType="facility"
  />
);

export const FuturePlansPage: React.FC = () => (
  <CmsGridSection
    kicker="Strategic Roadmap"
    title="Our Future Plans"
    subtitle="Expanding institutional capacity through senior secondary & technical education wings, higher education merit scholarships, and bilingual digital learning initiatives."
    sectionType="future_plan"
  />
);

/* ---------------- 14. GALLERY ---------------- */
interface GalleryItem {
  id: number;
  mediaType: string;
  album: string;
  title: string;
  caption: string;
  mediaUrl: string;
  eventDate: string;
}

export const GalleryPage: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [albumFilter, setAlbumFilter] = useState<string>('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then((r) => r.json())
      .then((json) => setItems(json.items ?? []));
  }, []);

  const albums = ['All', ...Array.from(new Set(items.map((i) => i.album)))];
  const visible = items.filter(
    (i) =>
      (mediaFilter === 'all' || i.mediaType === mediaFilter) &&
      (albumFilter === 'All' || i.album === albumFilter),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
            Visual Documentation
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
            Photo & Video Gallery
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex p-1 bg-[#EDF0EC]">
            {(['all', 'photo', 'video'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setMediaFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                  mediaFilter === t ? 'bg-white text-[#0F3D2E] shadow-sm' : 'text-[#4A5A51]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <select
            value={albumFilter}
            onChange={(e) => setAlbumFilter(e.target.value)}
            className="border border-[#D7DDD6] px-3 py-1.5 text-xs bg-white"
          >
            {albums.map((a) => (
              <option key={a} value={a}>
                Album: {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(item)}
            className="bg-white border border-[#E2E7E1] text-left group cursor-pointer overflow-hidden flex flex-col"
          >
            <div className="relative">
              <MediaFrame
                src={item.mediaUrl}
                alt={item.title}
                className="w-full h-52 object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
              {item.mediaType === 'video' && (
                <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                  <PlayCircle className="w-12 h-12 text-white" />
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-xs text-[#8C6A16] mb-1">
                {item.album} · <span className="font-mono-tabular">{item.eventDate}</span>
              </p>
              <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">{item.title}</h2>
              <p className="text-xs text-[#4A5A51] mt-1">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white max-w-2xl w-full border border-[#E2E7E1] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <MediaFrame
              src={lightbox.mediaUrl}
              alt={lightbox.title}
              className="w-full max-h-[60vh] object-cover"
            />
            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#8C6A16]">
                  {lightbox.album} · {lightbox.eventDate}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                  {lightbox.title}
                </h3>
                <p className="text-sm text-[#3A4A41] mt-1">{lightbox.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="px-3 py-1.5 text-xs border border-[#D7DDD6] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- 15. NEWS & EVENTS ---------------- */
interface NewsItem {
  id: number;
  itemType: string;
  title: string;
  summary: string;
  eventDate: string;
  location: string;
  imageUrl: string;
}

export const NewsPage: React.FC = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    fetch('/api/news')
      .then((r) => r.json())
      .then((json) => setItems(json.items ?? []));
  }, []);

  const tabs = [
    { key: 'all', label: 'All Updates' },
    { key: 'news', label: 'Latest News' },
    { key: 'upcoming_event', label: 'Upcoming Events' },
    { key: 'event_report', label: 'Event Reports' },
    { key: 'press_release', label: 'Press Releases' },
  ];

  const visible = items.filter((i) => typeFilter === 'all' || i.itemType === typeFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
            Institutional Bulletins
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">News & Events</h1>
        </div>
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#EDF0EC]">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                typeFilter === tab.key ? 'bg-white text-[#0F3D2E] shadow-sm' : 'text-[#4A5A51]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visible.map((item) => (
          <article key={item.id} className="bg-white border border-[#E2E7E1] overflow-hidden flex flex-col">
            {item.imageUrl ? (
              <MediaFrame src={item.imageUrl} alt={item.title} className="w-full h-48 object-cover" />
            ) : null}
            <div className="p-6 flex-1">
              <div className="flex items-center gap-2 text-xs text-[#8C6A16] mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <span className="font-mono-tabular">{item.eventDate}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{item.itemType.replace('_', ' ')}</span>
                {item.location ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#5B6B62]">{item.location}</span>
                  </>
                ) : null}
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
                {item.title}
              </h2>
              <p className="text-sm text-[#3A4A41] leading-relaxed">{item.summary}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
