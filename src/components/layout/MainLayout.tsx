// MainLayout.tsx - layout utama dengan sidebar + content area + global filter bar + onboarding
// Responsive untuk semua device dengan bottom navigation untuk mobile

import { Sidebar } from './Sidebar';
import { MobileHeader } from './MobileHeader';
import { BottomNav } from './BottomNav';
import { OnboardingProvider } from '@/contexts/OnboardingContext';
import { OnboardingTutorial } from '@/components/onboarding/OnboardingTutorial';
import { WelcomeModal } from '@/components/onboarding/WelcomeModal';
import { useSidebarState } from '@/hooks/useSidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { isOpen, isMobile, toggleSidebar, closeSidebar } = useSidebarState();

  return (
    <OnboardingProvider>
      <div className="min-h-[100dvh] bg-background">
        {/* Mobile Header */}
        <MobileHeader isOpen={isOpen} onToggle={toggleSidebar} />
        
        {/* Sidebar - Desktop fixed, Mobile overlay */}
        <Sidebar isOpen={isOpen} onClose={closeSidebar} isMobile={isMobile} />
        
        {/* Main Content - positioned next to sidebar on desktop */}
        <main 
          className="
            min-h-[100dvh]
            app-main-padding md:pt-0 md:pb-0 md:px-0
            md:ml-64 md:w-[calc(100vw-16rem)]
            w-full overflow-x-hidden
          "
        >
          <div className="w-full min-w-0 overflow-x-hidden">
            {children}
          </div>
        </main>
        
        {/* Bottom Navigation - Mobile only */}
        <BottomNav />
        
        {/* Onboarding Components */}
        <WelcomeModal />
        <OnboardingTutorial />
      </div>
    </OnboardingProvider>
  );
}
