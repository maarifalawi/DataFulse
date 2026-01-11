// Sidebar.tsx - navigasi utama aplikasi
// fixed di kiri, style notion-like, responsive

import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Target, 
  Upload, 
  Settings,
  PieChart,
  Calculator,
  Database,
  HelpCircle,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useApp } from '@/contexts/AppContext';
import { useOnboardingContext } from '@/contexts/OnboardingContext';
import { Button } from '@/components/ui/button';
import logo from '@/assets/logo.png';
const navItems = [
  { path: '/', label: 'Overview', icon: LayoutDashboard, tourId: 'nav-overview' },
  { path: '/cohort', label: 'Cohort Retention', icon: TrendingUp, tourId: 'nav-cohort' },
  { path: '/segmentation', label: 'Segmentasi', icon: PieChart, tourId: 'nav-segmentation' },
  { path: '/recommendations', label: 'Rekomendasi', icon: Target, tourId: 'nav-recommendations' },
  { path: '/simulator', label: 'Budget Simulator', icon: Calculator, tourId: 'nav-simulator' },
];

const secondaryItems = [
  { path: '/upload', label: 'Upload Data', icon: Upload, tourId: 'nav-upload' },
  { path: '/datasets', label: 'Dataset Manager', icon: Database, tourId: 'nav-datasets' },
  { path: '/tutorial', label: 'Tutorial', icon: HelpCircle, tourId: 'nav-tutorial' },
  { path: '/settings', label: 'Pengaturan', icon: Settings, tourId: 'nav-settings' },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  isMobile?: boolean;
}

export function Sidebar({ isOpen = true, onClose, isMobile = false }: SidebarProps) {
  const location = useLocation();
  const { users, events, dataLoaded } = useApp();

  const handleNavClick = () => {
    if (isMobile && onClose) {
      onClose();
    }
  };

  // Mobile: Overlay sidebar
  if (isMobile) {
    return (
      <>
        {/* Backdrop */}
        {isOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={onClose}
          />
        )}
        
        {/* Sidebar */}
        <aside 
          className={cn(
            "fixed left-0 top-0 z-50 h-screen w-72 border-r border-sidebar-border bg-sidebar transform transition-transform duration-300 ease-in-out md:hidden",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <SidebarContent 
            dataLoaded={dataLoaded}
            users={users}
            events={events}
            location={location}
            onNavClick={handleNavClick}
            showCloseButton
            onClose={onClose}
          />
        </aside>
      </>
    );
  }

  // Desktop: Fixed sidebar
  return (
    <aside className="hidden md:block fixed left-0 top-0 z-40 h-screen w-64 border-r border-sidebar-border bg-sidebar">
      <SidebarContent 
        dataLoaded={dataLoaded}
        users={users}
        events={events}
        location={location}
        onNavClick={handleNavClick}
      />
    </aside>
  );
}

interface SidebarContentProps {
  dataLoaded: boolean;
  users: any[];
  events: any[];
  location: ReturnType<typeof useLocation>;
  onNavClick: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}

function SidebarContent({ 
  dataLoaded, 
  users, 
  events, 
  location, 
  onNavClick,
  showCloseButton,
  onClose 
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Logo/Brand */}
      <div 
        className="flex h-16 items-center justify-between border-b border-sidebar-border px-5"
        data-tour="sidebar-brand"
      >
        <div className="flex items-center gap-2">
          <img src={logo} alt="DataPulse Logo" className="h-8 w-auto" />
          <div>
            <h1 className="text-sm font-semibold text-sidebar-foreground">DataPulse</h1>
            <p className="text-xs text-muted-foreground">Retention • Revenue • Targeting</p>
          </div>
        </div>
        {showCloseButton && (
          <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden">
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Data Status */}
      {dataLoaded && (
        <div className="mx-4 mt-4 rounded-lg bg-sidebar-accent p-3" data-tour="data-status">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-medium text-sidebar-accent-foreground">Data Aktif</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div>
              <span className="font-medium text-sidebar-foreground">{users.length.toLocaleString('id-ID')}</span> users
            </div>
            <div>
              <span className="font-medium text-sidebar-foreground">{events.length.toLocaleString('id-ID')}</span> events
            </div>
          </div>
        </div>
      )}
      
      {/* Placeholder for data-status when no data */}
      {!dataLoaded && (
        <div className="mx-4 mt-4 rounded-lg bg-muted/50 p-3" data-tour="data-status">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
            <span className="text-xs font-medium text-muted-foreground">Belum Ada Data</span>
          </div>
        </div>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Dashboard
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              data-tour={item.tourId}
              onClick={onNavClick}
              className={cn(
                'nav-item',
                isActive && 'nav-item-active'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="my-4 border-t border-sidebar-border" />
        
        <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Kelola
        </p>
        {secondaryItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              data-tour={item.tourId}
              onClick={onNavClick}
              className={cn(
                'nav-item',
                isActive && 'nav-item-active'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer with Tutorial Button */}
      <SidebarFooter />
    </div>
  );
}

function SidebarFooter() {
  const { hasCompleted, startTutorial, resetOnboarding } = useOnboardingContext();

  const handleStartTutorial = () => {
    if (hasCompleted) {
      resetOnboarding();
    }
    setTimeout(() => startTutorial(), 100);
  };

  return (
    <div className="border-t border-sidebar-border p-4 space-y-3">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleStartTutorial}
        className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
      >
        <HelpCircle className="h-4 w-4" />
        {hasCompleted ? 'Ulangi Tutorial' : 'Mulai Tutorial'}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        v1.0 • Data disimpan lokal
      </p>
    </div>
  );
}
