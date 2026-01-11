// Pull to Refresh component for mobile
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PullToRefreshIndicatorProps {
  pullDistance: number;
  isRefreshing: boolean;
  progress: number;
  threshold?: number;
}

export function PullToRefreshIndicator({ 
  pullDistance, 
  isRefreshing, 
  progress,
  threshold = 80 
}: PullToRefreshIndicatorProps) {
  if (pullDistance <= 0 && !isRefreshing) return null;

  return (
    <div 
      className="absolute top-0 left-0 right-0 flex items-center justify-center z-10 pointer-events-none"
      style={{ 
        height: `${Math.max(pullDistance, isRefreshing ? threshold / 2 : 0)}px`,
        opacity: Math.min(progress * 1.5, 1)
      }}
    >
      <div className={cn(
        "flex items-center justify-center w-10 h-10 rounded-full bg-card shadow-lg border",
        isRefreshing && "animate-pulse"
      )}>
        <RefreshCw 
          className={cn(
            "w-5 h-5 text-primary transition-transform",
            isRefreshing && "animate-spin"
          )}
          style={{ 
            transform: !isRefreshing ? `rotate(${progress * 360}deg)` : undefined 
          }}
        />
      </div>
    </div>
  );
}
