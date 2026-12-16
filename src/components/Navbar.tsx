import React, { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ALL_PAGES, type PageId } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const { profile, signIn, signOutUser } = useAuth();

  const go = (page: PageId) => {
    onNavigate(page);
    setDirectoryOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const groups: Array<'Foundation' | 'Programs & Campus' | 'Portals' | 'Operations'> = [
    'Foundation',
    'Programs & Campus',
    'Portals',
    'Operations',
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E7E1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D2E]"
        >
          <img
            src="/src/assets/images/foundation_emblem_crest_1797429538080.jpg"
            alt="Baqitullah Welfare Foundation crest"
            referrerPolicy="no-referrer"
            className="w-8 h-8 object-contain shrink-0"
          />
          <span className="font-display text-xl font-semibold tracking-tight text-[#0F3D2E] whitespace-nowrap">
            Baqitullah Welfare Foundation
          </span>
        </button>

        {/* Zone 2: 5 Concise Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#2E3D35]">
          <button
            type="button"
            onClick={() => go('orphans')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
              currentPage === 'orphans'
                ? 'text-[#0F3D2E] border-b border-[#B88A1E]'
                : 'hover:text-[#0F3D2E]'
            }`}
          >
            Orphan Care
          </button>
          <button
            type="button"
            onClick={() => go('admissions')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
              currentPage === 'admissions'
                ? 'text-[#0F3D2E] border-b border-[#B88A1E]'
                : 'hover:text-[#0F3D2E]'
            }`}
          >
            Admissions
          </button>
          <button
            type="button"
            onClick={() => go('transparency')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
              currentPage === 'transparency'
                ? 'text-[#0F3D2E] border-b border-[#B88A1E]'
                : 'hover:text-[#0F3D2E]'
            }`}
          >
            Transparency
          </button>
          <button
            type="button"
            onClick={() => go('donor-dashboard')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
              currentPage === 'donor-dashboard'
                ? 'text-[#0F3D2E] border-b border-[#B88A1E]'
                : 'hover:text-[#0F3D2E]'
            }`}
          >
            Donor Portal
          </button>
          <button
            type="button"
            onClick={() => setDirectoryOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#0F3D2E] transition-colors cursor-pointer"
          >
            <span>All Sections</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${directoryOpen ? 'rotate-180' : ''}`} />
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => go('donate')}
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] border border-[#0F3D2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Donate Now
          </button>
          <button
            type="button"
            onClick={() => setDirectoryOpen((prev) => !prev)}
            aria-label="Open directory navigation"
            className="lg:hidden p-2 text-[#0F3D2E] border border-[#D7DDD6] hover:bg-[#F3F5F2] cursor-pointer"
          >
            {directoryOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Full 19-Page + Admin Directory Drawer */}
      {directoryOpen && (
        <div className="border-t border-[#E2E7E1] bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-[#E9ECE8]">
              <div className="text-xs text-[#54645B]">
                {profile ? (
                  <span>
                    Signed in as <strong className="text-[#0F3D2E]">{profile.email}</strong> · Role:{' '}
                    <span className="font-mono-tabular text-[#9A7214]">{profile.role}</span>
                  </span>
                ) : (
                  <span>Sign in to access Donor Dashboard, Staff Modules, and Admin Controls.</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {profile ? (
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="px-3 py-1.5 text-xs font-medium border border-[#D7DDD6] text-[#111C16] hover:bg-[#F3F5F2] cursor-pointer"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => signIn()}
                    className="px-3 py-1.5 text-xs font-medium bg-[#B88A1E] text-white hover:bg-[#9E7516] cursor-pointer"
                  >
                    Member / Staff Sign In
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDirectoryOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#54645B] hover:text-[#111C16] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {groups.map((group) => (
                <div key={group}>
                  <h4 className="font-sans text-xs font-semibold tracking-wider text-[#8C6A16] mb-3">
                    {group}
                  </h4>
                  <ul className="space-y-1.5">
                    {ALL_PAGES.filter((p) => p.group === group).map((item) => {
                      const active = currentPage === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => go(item.id)}
                            className={`w-full text-left text-sm py-1 transition-colors cursor-pointer ${
                              active
                                ? 'font-semibold text-[#0F3D2E] underline decoration-[#B88A1E] underline-offset-4'
                                : 'text-[#394A41] hover:text-[#0F3D2E]'
                            }`}
                          >
                            {item.label}
                            {item.restricted ? (
                              <span className="ml-1.5 text-[11px] text-[#7D8C83]">· Staff</span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
