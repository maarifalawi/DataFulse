// KPICard.tsx - kartu metric dengan style pastel

import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'mint' | 'lavender' | 'peach' | 'sky';
  className?: string;
}

export function KPICard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  variant = 'default',
  className 
}: KPICardProps) {
  const variantClasses = {
    default: 'kpi-card',
    mint: 'kpi-card-mint',
    lavender: 'kpi-card-lavender',
    peach: 'kpi-card-peach',
    sky: 'kpi-card-sky'
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.value > 0) return TrendingUp;
    if (trend.value < 0) return TrendingDown;
    return Minus;
  };

  const TrendIcon = getTrendIcon();

  return (
    <div className={cn(variantClasses[variant], 'animate-fade-in p-3 md:p-5 min-w-0 overflow-hidden w-full', className)}>
      <div className="flex items-start justify-between gap-2 min-w-0 overflow-hidden">
        <div className="flex-1 min-w-0 overflow-hidden">
          <p className="text-xs md:text-sm font-medium text-muted-foreground truncate">{title}</p>
          <p className="mt-1 md:mt-2 text-sm sm:text-base md:text-lg font-bold text-foreground truncate leading-tight">{value}</p>
          {subtitle && (
            <p className="mt-0.5 md:mt-1 text-[10px] md:text-xs text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className="rounded-lg bg-primary/10 p-1.5 md:p-2 flex-shrink-0">
            <Icon className="h-4 w-4 md:h-5 md:w-5 text-primary" />
          </div>
        )}
      </div>
      {trend && TrendIcon && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          <TrendIcon className={cn(
            'h-3 w-3',
            trend.value > 0 && 'text-success',
            trend.value < 0 && 'text-destructive',
            trend.value === 0 && 'text-muted-foreground'
          )} />
          <span className={cn(
            'font-medium',
            trend.value > 0 && 'text-success',
            trend.value < 0 && 'text-destructive',
            trend.value === 0 && 'text-muted-foreground'
          )}>
            {trend.value > 0 ? '+' : ''}{trend.value}%
          </span>
          <span className="text-muted-foreground">{trend.label}</span>
        </div>
      )}
    </div>
  );
}
