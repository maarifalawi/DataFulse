// useSidebar.ts - Hook untuk mengelola state sidebar responsive

import { useState, useEffect } from 'react';
import { useIsMobile } from './use-mobile';

export function useSidebarState() {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  // Auto-close sidebar when switching to desktop
  useEffect(() => {
    if (!isMobile) {
      setIsOpen(false);
    }
  }, [isMobile]);

  // Close sidebar when route changes on mobile
  const closeSidebar = () => {
    if (isMobile) {
      setIsOpen(false);
    }
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  return {
    isOpen,
    isMobile,
    toggleSidebar,
    closeSidebar,
    setIsOpen,
  };
}
