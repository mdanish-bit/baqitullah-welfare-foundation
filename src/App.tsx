import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage, GovernancePage } from './pages/AboutGovernancePages.tsx';
import { OrphanCarePage } from './pages/OrphanCarePage.tsx';
import { DonationPortalPage } from './pages/DonationPortalPage.tsx';
import { AdmissionPortalPage } from './pages/AdmissionPortalPage.tsx';
import { HostelPage, MedicalPage, StaffPage, StudentsPage } from './pages/OperationsPages.tsx';
import {
  ActivitiesPage,
  FacilitiesPage,
  FuturePlansPage,
  GalleryPage,
  NewsPage,
} from './pages/ProgramsMediaPages.tsx';
import { ImpactPage, TransparencyPage } from './pages/ImpactTransparencyPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { DonorDashboardPage } from './pages/DonorDashboardPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import type { PageId } from './types.ts';

function AppShell() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'about':
        return <AboutPage onNavigate={setCurrentPage} />;
      case 'orphans':
        return <OrphanCarePage onNavigate={setCurrentPage} />;
      case 'donate':
        return <DonationPortalPage />;
      case 'admissions':
        return <AdmissionPortalPage />;
      case 'students':
        return <StudentsPage />;
      case 'hostel':
        return <HostelPage />;
      case 'medical':
        return <MedicalPage />;
      case 'staff':
        return <StaffPage />;
      case 'governance':
        return <GovernancePage />;
      case 'activities':
        return <ActivitiesPage />;
      case 'facilities':
        return <FacilitiesPage />;
      case 'future-plans':
        return <FuturePlansPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'news':
        return <NewsPage />;
      case 'impact':
        return <ImpactPage />;
      case 'transparency':
        return <TransparencyPage />;
      case 'contact':
        return <ContactPage />;
      case 'donor-dashboard':
        return <DonorDashboardPage onNavigate={setCurrentPage} />;
      case 'admin':
        return <AdminDashboardPage onNavigate={setCurrentPage} />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAF8] text-[#111C16]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={setCurrentPage} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
