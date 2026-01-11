// GlobalFilterBar.tsx - Bar filter global yang muncul di bawah TopBar
// Menampilkan filter aktif sebagai chips dan quick actions

import { X, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/contexts/AppContext';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface GlobalFilterBarProps {
  className?: string;
}

export function GlobalFilterBar({ className }: GlobalFilterBarProps) {
  const { filters, setFilters, dataLoaded } = useApp();

  // Check if any filters are active
  const hasDateFilter = filters.dateRange.start || filters.dateRange.end;
  const activeFilters = [
    ...filters.channels.map(v => ({ type: 'channels' as const, value: v, label: `Channel: ${v}` })),
    ...filters.regions.map(v => ({ type: 'regions' as const, value: v, label: `Region: ${v}` })),
    ...filters.plans.map(v => ({ type: 'plans' as const, value: v, label: `Plan: ${v}` })),
    ...filters.segments.map(v => ({ type: 'segments' as const, value: v, label: `Segment: ${v}` })),
    ...filters.platforms.map(v => ({ type: 'platforms' as const, value: v, label: `Platform: ${v}` })),
  ];

  const hasAnyFilter = activeFilters.length > 0 || hasDateFilter;

  if (!dataLoaded || !hasAnyFilter) {
    return null;
  }

  const removeFilter = (type: 'channels' | 'regions' | 'plans' | 'segments' | 'platforms', value: string) => {
    setFilters({
      [type]: filters[type].filter(v => v !== value)
    });
  };

  const clearDateRange = () => {
    setFilters({
      dateRange: { start: null, end: null }
    });
  };

  const clearAllFilters = () => {
    setFilters({
      channels: [],
      regions: [],
      plans: [],
      segments: [],
      platforms: [],
      dateRange: { start: null, end: null }
    });
  };

  return (
    <div 
      className={cn(
        'flex flex-wrap items-center gap-2 px-4 md:px-6 py-2 bg-muted/30 border-b',
        'sm:flex-nowrap',
        className
      )}
      data-tour="global-filter"
    >
      <span className="text-xs text-muted-foreground shrink-0 hidden sm:inline">Filter aktif:</span>
      
      {/* Date Range Chip */}
      {hasDateFilter && (
        <Badge variant="secondary" className="gap-1 shrink-0">
          {filters.dateRange.start && filters.dateRange.end ? (
            <>
              {format(new Date(filters.dateRange.start), 'd MMM', { locale: id })} - {format(new Date(filters.dateRange.end), 'd MMM yy', { locale: id })}
            </>
          ) : filters.dateRange.start ? (
            <>Dari {format(new Date(filters.dateRange.start), 'd MMM yy', { locale: id })}</>
          ) : (
            <>Sampai {format(new Date(filters.dateRange.end!), 'd MMM yy', { locale: id })}</>
          )}
          <button
            onClick={clearDateRange}
            className="ml-1 hover:bg-muted rounded-full p-0.5"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      )}

      {/* Filter Chips */}
      {activeFilters.map((filter, idx) => (
        <Badge key={`${filter.type}-${filter.value}-${idx}`} variant="secondary" className="gap-1 shrink-0">
          {filter.label}
          <button
            onClick={() => removeFilter(filter.type, filter.value)}
            className="ml-1 hover:bg-muted rounded-full p-0.5"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      {/* Clear All */}
      <Button
        variant="ghost"
        size="sm"
        onClick={clearAllFilters}
        className="h-6 px-2 text-xs shrink-0 ml-auto"
      >
        <RotateCcw className="h-3 w-3 mr-1" />
        Reset
      </Button>
    </div>
  );
}
