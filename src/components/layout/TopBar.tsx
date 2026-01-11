// TopBar.tsx - topbar dengan global filters dan report generation
// sticky di atas, ada date range, granularity, segment filters

import { useState } from 'react';
import { Calendar, Filter, Download, ChevronDown, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/contexts/AppContext';
import { getUniqueValues, getUniquePlatforms } from '@/lib/metrics';
import { downloadHTMLReport, previewHTMLReport } from '@/lib/report-generator';
import { GlobalFilterBar } from './GlobalFilterBar';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { toast } from 'sonner';

interface TopBarProps {
  title: string;
  onExport?: () => void;
  exportLabel?: string;
}

export function TopBar({ title, onExport, exportLabel = 'Export CSV' }: TopBarProps) {
  const { users, events, filters, setFilters, dataLoaded, settings, datasets, currentDatasetId } = useApp();
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  // get unique values buat filter options
  const channels = getUniqueValues(users, 'channel');
  const regions = getUniqueValues(users, 'region');
  const plans = getUniqueValues(users, 'plan');
  const segments = getUniqueValues(users, 'segment');
  const platforms = getUniquePlatforms(events);

  // count active filters
  const activeFilterCount = 
    filters.channels.length + 
    filters.regions.length + 
    filters.plans.length + 
    filters.segments.length +
    filters.platforms.length;

  // format date range untuk display
  const dateRangeLabel = filters.dateRange.start && filters.dateRange.end
    ? `${format(new Date(filters.dateRange.start), 'd MMM', { locale: id })} - ${format(new Date(filters.dateRange.end), 'd MMM yyyy', { locale: id })}`
    : 'Pilih tanggal';

  const handleDateSelect = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && range?.to) {
      setFilters({
        dateRange: {
          start: format(range.from, 'yyyy-MM-dd'),
          end: format(range.to, 'yyyy-MM-dd')
        }
      });
    }
  };

  const clearDateRange = () => {
    setFilters({
      dateRange: { start: null, end: null }
    });
  };

  const toggleFilter = (type: 'channels' | 'regions' | 'plans' | 'segments' | 'platforms', value: string) => {
    const current = filters[type];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    setFilters({ [type]: updated });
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

  // cari nama dataset aktif
  const currentDataset = datasets.find(d => d.id === currentDatasetId);
  const datasetName = currentDataset?.name || undefined;

  const handleGenerateReport = () => {
    if (!dataLoaded) {
      toast.error('Tidak ada data untuk di-report');
      return;
    }
    
    downloadHTMLReport({
      users,
      events,
      settings,
      filters,
      datasetName
    });
    
    toast.success('Report HTML berhasil didownload!');
  };

  const handlePreviewReport = () => {
    if (!dataLoaded) {
      toast.error('Tidak ada data untuk di-report');
      return;
    }
    
    previewHTMLReport({
      users,
      events,
      settings,
      filters,
      datasetName
    });
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 md:h-16 items-center justify-between px-4 md:px-6">
          {/* Title */}
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <h1 className="text-lg md:text-xl font-semibold text-foreground truncate">{title}</h1>
            {dataLoaded && activeFilterCount > 0 && (
              <Badge variant="outline" className="text-xs hidden sm:flex">
                {activeFilterCount} filter aktif
              </Badge>
            )}
          </div>

          {/* Controls */}
          {dataLoaded && (
            <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
              {/* Date Range Picker */}
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1 md:gap-2 px-2 md:px-3">
                    <Calendar className="h-4 w-4" />
                    <span className="hidden lg:inline">{dateRangeLabel}</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <CalendarComponent
                    mode="range"
                    selected={{
                      from: filters.dateRange.start ? new Date(filters.dateRange.start) : undefined,
                      to: filters.dateRange.end ? new Date(filters.dateRange.end) : undefined
                    }}
                    onSelect={handleDateSelect}
                    numberOfMonths={1}
                    className="md:hidden"
                  />
                  <CalendarComponent
                    mode="range"
                    selected={{
                      from: filters.dateRange.start ? new Date(filters.dateRange.start) : undefined,
                      to: filters.dateRange.end ? new Date(filters.dateRange.end) : undefined
                    }}
                    onSelect={handleDateSelect}
                    numberOfMonths={2}
                    className="hidden md:block"
                  />
                  {filters.dateRange.start && (
                    <div className="border-t p-2">
                      <Button variant="ghost" size="sm" onClick={clearDateRange} className="w-full">
                        Hapus filter tanggal
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>

              {/* Granularity - Hidden on mobile */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1 md:gap-2 px-2 md:px-3 hidden sm:flex">
                    <span className="capitalize text-xs md:text-sm">{filters.granularity === 'daily' ? 'Harian' : filters.granularity === 'weekly' ? 'Mingguan' : 'Bulanan'}</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setFilters({ granularity: 'daily' })}>
                    Harian
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilters({ granularity: 'weekly' })}>
                    Mingguan
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilters({ granularity: 'monthly' })}>
                    Bulanan
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Segment Filters */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant={activeFilterCount > 0 ? "default" : "outline"} 
                    size="sm" 
                    className="gap-1 md:gap-2 px-2 md:px-3"
                    data-tour="global-filter"
                  >
                    <Filter className="h-4 w-4" />
                    <span className="hidden md:inline">Filter</span>
                    {activeFilterCount > 0 && (
                      <Badge variant="secondary" className="ml-0.5 md:ml-1 h-5 px-1 md:px-1.5 text-xs bg-background text-foreground">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 max-h-96 overflow-y-auto">
                  {channels.length > 0 && (
                    <>
                      <DropdownMenuLabel className="flex items-center justify-between">
                        Channel
                        {filters.channels.length > 0 && (
                          <Badge variant="secondary" className="text-xs">{filters.channels.length}</Badge>
                        )}
                      </DropdownMenuLabel>
                      {channels.map(channel => (
                        <DropdownMenuCheckboxItem
                          key={channel}
                          checked={filters.channels.includes(channel)}
                          onCheckedChange={() => toggleFilter('channels', channel)}
                        >
                          {channel}
                        </DropdownMenuCheckboxItem>
                      ))}
                      <DropdownMenuSeparator />
                    </>
                  )}
                  
                  {regions.length > 0 && (
                    <>
                      <DropdownMenuLabel className="flex items-center justify-between">
                        Region
                        {filters.regions.length > 0 && (
                          <Badge variant="secondary" className="text-xs">{filters.regions.length}</Badge>
                        )}
                      </DropdownMenuLabel>
                      {regions.map(region => (
                        <DropdownMenuCheckboxItem
                          key={region}
                          checked={filters.regions.includes(region)}
                          onCheckedChange={() => toggleFilter('regions', region)}
                        >
                          {region}
                        </DropdownMenuCheckboxItem>
                      ))}
                      <DropdownMenuSeparator />
                    </>
                  )}

                  {plans.length > 0 && (
                    <>
                      <DropdownMenuLabel className="flex items-center justify-between">
                        Plan
                        {filters.plans.length > 0 && (
                          <Badge variant="secondary" className="text-xs">{filters.plans.length}</Badge>
                        )}
                      </DropdownMenuLabel>
                      {plans.map(plan => (
                        <DropdownMenuCheckboxItem
                          key={plan}
                          checked={filters.plans.includes(plan)}
                          onCheckedChange={() => toggleFilter('plans', plan)}
                        >
                          {plan}
                        </DropdownMenuCheckboxItem>
                      ))}
                      <DropdownMenuSeparator />
                    </>
                  )}

                  {segments.length > 0 && (
                    <>
                      <DropdownMenuLabel className="flex items-center justify-between">
                        Segment
                        {filters.segments.length > 0 && (
                          <Badge variant="secondary" className="text-xs">{filters.segments.length}</Badge>
                        )}
                      </DropdownMenuLabel>
                      {segments.map(segment => (
                        <DropdownMenuCheckboxItem
                          key={segment}
                          checked={filters.segments.includes(segment)}
                          onCheckedChange={() => toggleFilter('segments', segment)}
                        >
                          {segment}
                        </DropdownMenuCheckboxItem>
                      ))}
                      <DropdownMenuSeparator />
                    </>
                  )}

                  {platforms.length > 0 && (
                    <>
                      <DropdownMenuLabel className="flex items-center justify-between">
                        Platform
                        {filters.platforms.length > 0 && (
                          <Badge variant="secondary" className="text-xs">{filters.platforms.length}</Badge>
                        )}
                      </DropdownMenuLabel>
                      {platforms.map(platform => (
                        <DropdownMenuCheckboxItem
                          key={platform}
                          checked={filters.platforms.includes(platform)}
                          onCheckedChange={() => toggleFilter('platforms', platform)}
                        >
                          {platform}
                        </DropdownMenuCheckboxItem>
                      ))}
                    </>
                  )}

                  {activeFilterCount > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={clearAllFilters} className="text-destructive justify-center">
                        Hapus semua filter
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Report Generation */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1 md:gap-2 px-2 md:px-3">
                    <FileText className="h-4 w-4" />
                    <span className="hidden lg:inline">Report</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handlePreviewReport}>
                    Preview Report
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleGenerateReport}>
                    Download HTML Report
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Export Button */}
              {onExport && (
                <Button variant="default" size="sm" onClick={onExport} className="gap-1 md:gap-2 px-2 md:px-3">
                  <Download className="h-4 w-4" />
                  <span className="hidden lg:inline">{exportLabel}</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </header>
      
      {/* Global Filter Bar - shows active filters as chips */}
      {dataLoaded && (
        <GlobalFilterBar />
      )}
    </>
  );
}
