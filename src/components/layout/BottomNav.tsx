// BottomNav.tsx - Bottom navigation bar khusus mobile
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Upload, Users, Settings, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Beranda' },
  { path: '/upload', icon: Upload, label: 'Upload' },
  { path: '/cohort', icon: Users, label: 'Kohort' },
  { path: '/settings', icon: Settings, label: 'Pengaturan' },
];

// Halaman yang tidak menampilkan bottom nav
const hiddenRoutes = ['/tutorial'];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide bottom nav on certain routes
  if (hiddenRoutes.includes(location.pathname)) {
    return null;
  }

  return (
    <nav 
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border"
      style={{ 
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)'
      }}
    >
      <div className="flex items-center justify-around h-14 landscape-compact bottom-nav-landscape">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 px-3 py-1 min-w-[60px] max-w-[80px] flex-1 transition-all active:scale-95',
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className={cn(
                'p-1 rounded-lg transition-all',
                isActive && 'bg-primary/10'
              )}>
                <Icon className={cn('h-5 w-5', isActive && 'stroke-[2.5]')} />
              </div>
              <span className={cn(
                'text-[10px] font-medium leading-tight truncate landscape-hide',
                isActive && 'font-semibold'
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
