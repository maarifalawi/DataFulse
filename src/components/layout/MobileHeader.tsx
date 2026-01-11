// MobileHeader.tsx - Header untuk tampilan mobile dengan hamburger menu

import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MobileHeaderProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function MobileHeader({ isOpen, onToggle }: MobileHeaderProps) {
  return (
    <header 
      className="fixed top-0 left-0 right-0 z-50 flex flex-col border-b border-border bg-background/95 backdrop-blur-lg md:hidden"
      style={{ 
        paddingTop: 'env(safe-area-inset-top)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)'
      }}
    >
      <div className="flex h-14 w-full items-center justify-between px-4 landscape-compact header-landscape">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            DD
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold truncate">Decision Dashboard</h1>
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          className="flex-shrink-0"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>
    </header>
  );
}
