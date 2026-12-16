export type PageId =
  | 'home'
  | 'about'
  | 'orphans'
  | 'donate'
  | 'admissions'
  | 'students'
  | 'hostel'
  | 'medical'
  | 'staff'
  | 'governance'
  | 'activities'
  | 'facilities'
  | 'future-plans'
  | 'gallery'
  | 'news'
  | 'impact'
  | 'transparency'
  | 'contact'
  | 'donor-dashboard'
  | 'admin';

export interface NavItem {
  id: PageId;
  label: string;
  group: 'Foundation' | 'Programs & Campus' | 'Operations' | 'Portals';
  restricted?: boolean;
}

export const ALL_PAGES: NavItem[] = [
  { id: 'home', label: 'Home', group: 'Foundation' },
  { id: 'about', label: 'About Us', group: 'Foundation' },
  { id: 'governance', label: 'General Body & Governance', group: 'Foundation' },
  { id: 'impact', label: 'Our Impact & Success Stories', group: 'Foundation' },
  { id: 'transparency', label: 'Reports & Transparency', group: 'Foundation' },
  { id: 'contact', label: 'Contact Us & Feedback', group: 'Foundation' },

  { id: 'orphans', label: 'Orphan Care & Sponsorship', group: 'Programs & Campus' },
  { id: 'activities', label: 'Our Activities & Projects', group: 'Programs & Campus' },
  { id: 'facilities', label: 'Our Facilities', group: 'Programs & Campus' },
  { id: 'future-plans', label: 'Our Future Plans', group: 'Programs & Campus' },
  { id: 'gallery', label: 'Gallery', group: 'Programs & Campus' },
  { id: 'news', label: 'News & Events', group: 'Programs & Campus' },

  { id: 'donate', label: 'Donation Portal', group: 'Portals' },
  { id: 'admissions', label: 'Online Admission Portal', group: 'Portals' },
  { id: 'donor-dashboard', label: 'Donor Dashboard', group: 'Portals' },
  { id: 'admin', label: 'Admin Panel', group: 'Portals', restricted: true },

  { id: 'students', label: 'Student Management System', group: 'Operations', restricted: true },
  { id: 'hostel', label: 'Boarding & Hostel Management', group: 'Operations', restricted: true },
  { id: 'medical', label: 'Medical Management', group: 'Operations', restricted: true },
  { id: 'staff', label: 'Staff & Faculty Management', group: 'Operations', restricted: true },
];

export interface AuthUserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  country: string;
  role: string;
  isActive: boolean;
}

export interface ToastNotice {
  type: 'success' | 'error' | 'info';
  message: string;
}
