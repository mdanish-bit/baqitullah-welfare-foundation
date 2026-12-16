import React from 'react';
import { ALL_PAGES, type PageId } from '../types.ts';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const go = (id: PageId) => {
    onNavigate(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0C2E23] text-[#E6ECE8] border-t border-[#1C4D3D] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-[#1D4E3E]">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img
                src="/src/assets/images/foundation_emblem_crest_1797429538080.jpg"
                alt="Baqitullah Welfare Foundation crest"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain bg-white p-0.5"
              />
              <span className="font-display text-lg font-semibold text-white">
                Baqitullah Welfare Foundation
              </span>
            </div>
            <p className="text-sm text-[#B7C7BE] leading-relaxed">
              Dedicated to dignified orphan care, free formal education, residential boarding, and
              preventive community healthcare.
            </p>
            <p className="mt-4 text-xs text-[#D4AF37]">
              Notice: Demo statistics, placeholder office addresses, and sample records are marked
              until official institutional filings are uploaded.
            </p>
          </div>

          <div>
            <h4 className="font-sans text-xs font-semibold tracking-wider text-[#D4AF37] mb-3">
              Foundation & Governance
            </h4>
            <ul className="space-y-2 text-sm text-[#C7D5CD]">
              {ALL_PAGES.filter((p) => p.group === 'Foundation').map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => go(p.id)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans text-xs font-semibold tracking-wider text-[#D4AF37] mb-3">
              Programs & Campus
            </h4>
            <ul className="space-y-2 text-sm text-[#C7D5CD]">
              {ALL_PAGES.filter((p) => p.group === 'Programs & Campus').map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => go(p.id)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans text-xs font-semibold tracking-wider text-[#D4AF37] mb-3">
              Portals & Operations
            </h4>
            <ul className="space-y-2 text-sm text-[#C7D5CD]">
              {[
                ...ALL_PAGES.filter((p) => p.group === 'Portals'),
                ...ALL_PAGES.filter((p) => p.group === 'Operations'),
              ].map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => go(p.id)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BB0A5]">
          <p>
            © {new Date().getFullYear()} Baqitullah Welfare Foundation · Registration No. [Placeholder Pending Official Verification]
          </p>
          <p>
            Headquarters: [Placeholder Campus Address] · Helpline: +92 (000) 000-0000 [Placeholder]
          </p>
        </div>
      </div>
    </footer>
  );
};
