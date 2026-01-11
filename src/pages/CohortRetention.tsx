// CohortRetention.tsx - halaman cohort retention dengan heatmap dan retention curve
// lengkap interaktif bisa highlight cohort tertentu - FULLY RESPONSIVE

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, TrendingUp, Info } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { TableMobile, type TableColumn } from '@/components/common/TableMobile';
import { useApp } from '@/contexts/AppContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { calculateCohortRetention, type CohortData } from '@/lib/metrics';
import { exportCohortMatrix } from '@/lib/export';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import { staggerContainer, staggerItem } from '@/components/common/PageTransition';

// warna buat retention curve (max 8 cohort terbaru ditampilin)
const COHORT_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  '#8884d8',
  '#82ca9d',
  '#ffc658',
];

export default function CohortRetention() {
  const navigate = useNavigate();
  const { users, events, settings, filters, dataLoaded, isLoading } = useApp();
  const isMobile = useIsMobile();
  const [selectedCohort, setSelectedCohort] = useState<string | null>(null);
  const [showPeriods, setShowPeriods] = useState<string>('12');

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden p-3 sm:p-4 md:p-6">
        <TopBar title="Cohort Retention" />
        <LoadingSkeleton variant="cohort" />
      </div>
    );
  }

  if (!dataLoaded) {
    return (
      <div className="min-h-screen">
        <TopBar title="Cohort Retention" />
        <EmptyState
          icon={Upload}
          title="Belum ada data"
          description="Upload data users dan events untuk melihat analisis cohort retention."
          action={{ label: 'Upload Data', onClick: () => navigate('/upload') }}
        />
      </div>
    );
  }

  const cohortData = calculateCohortRetention(users, events, settings, filters);
  const periodsToShow = parseInt(showPeriods);

  // transform data buat retention curve chart
  const retentionCurveData = useMemo(() => {
    if (!cohortData.length) return [];
    
    const maxPeriods = Math.min(periodsToShow, Math.max(...cohortData.map(c => c.periods.length)));
    const data = [];
    
    for (let i = 0; i < maxPeriods; i++) {
      const point: Record<string, unknown> = { period: `P${i}` };
      
      // ambil 8 cohort terbaru buat ditampilin di chart
      const recentCohorts = cohortData.slice(-8);
      recentCohorts.forEach((cohort) => {
        if (cohort.periods[i] >= 0) {
          point[cohort.cohortName] = cohort.periods[i];
        }
      });
      
      data.push(point);
    }
    
    return data;
  }, [cohortData, periodsToShow]);

  // average retention per period (buat benchmark line)
  const avgRetention = useMemo(() => {
    if (!cohortData.length) return [];
    
    const maxPeriods = Math.min(periodsToShow, Math.max(...cohortData.map(c => c.periods.length)));
    const avgs = [];
    
    for (let i = 0; i < maxPeriods; i++) {
      const values = cohortData
        .map(c => c.periods[i])
        .filter(v => v >= 0);
      
      if (values.length > 0) {
        avgs.push({
          period: `P${i}`,
          average: values.reduce((a, b) => a + b, 0) / values.length
        });
      }
    }
    
    return avgs;
  }, [cohortData, periodsToShow]);

  const handleExport = () => {
    exportCohortMatrix(cohortData);
  };

  // fungsi buat dapetin warna heatmap
  const getHeatmapColor = (value: number, isSelected: boolean) => {
    if (value < 0) return 'bg-muted/50 text-muted-foreground';
    
    const baseClasses = isSelected ? 'ring-2 ring-primary ring-offset-1' : '';
    
    if (value >= 80) return cn('bg-emerald-500 text-white', baseClasses);
    if (value >= 60) return cn('bg-emerald-400 text-white', baseClasses);
    if (value >= 40) return cn('bg-amber-400 text-amber-900', baseClasses);
    if (value >= 20) return cn('bg-orange-300 text-orange-900', baseClasses);
    if (value >= 10) return cn('bg-rose-200 text-rose-800', baseClasses);
    return cn('bg-rose-100 text-rose-700', baseClasses);
  };

  // stats summary
  const avgPeriod0 = cohortData.length > 0
    ? cohortData.reduce((sum, c) => sum + (c.periods[0] >= 0 ? c.periods[0] : 0), 0) / cohortData.filter(c => c.periods[0] >= 0).length
    : 0;
  
  const avgPeriod3 = cohortData.length > 0
    ? cohortData.filter(c => c.periods[3] >= 0).reduce((sum, c) => sum + c.periods[3], 0) / cohortData.filter(c => c.periods[3] >= 0).length || 0
    : 0;

  const recentCohorts = cohortData.slice(-8);

  // Mobile card columns for cohort data
  const cohortColumns: TableColumn<CohortData>[] = [
    { 
      key: 'cohortName', 
      header: 'Cohort', 
      isPrimary: true,
      render: (v) => <span className="font-medium text-primary">{v}</span>
    },
    { 
      key: 'userCount', 
      header: 'Users',
      render: (v) => v.toLocaleString('id-ID')
    },
    { 
      key: 'periods', 
      header: 'P0',
      accessor: (item) => item.periods[0],
      render: (v) => v >= 0 ? (
        <Badge variant={v >= 60 ? 'default' : v >= 30 ? 'secondary' : 'destructive'} className="text-[10px]">
          {v.toFixed(0)}%
        </Badge>
      ) : '-'
    },
    { 
      key: 'p1', 
      header: 'P1',
      accessor: (item) => item.periods[1],
      render: (v) => v >= 0 ? (
        <Badge variant={v >= 40 ? 'default' : v >= 20 ? 'secondary' : 'destructive'} className="text-[10px]">
          {v.toFixed(0)}%
        </Badge>
      ) : '-'
    },
    { 
      key: 'p2', 
      header: 'P2',
      accessor: (item) => item.periods[2],
      hideOnMobile: true,
      render: (v) => v >= 0 ? `${v.toFixed(0)}%` : '-'
    },
    { 
      key: 'p3', 
      header: 'P3',
      accessor: (item) => item.periods[3],
      hideOnMobile: true,
      render: (v) => v >= 0 ? `${v.toFixed(0)}%` : '-'
    },
  ];

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden overflow-y-auto">
      <TopBar title="Cohort Retention" onExport={handleExport} />
      
      <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 pb-24 sm:pb-8">
        {/* Summary Stats - 2x3 grid on mobile for better fit */}
        <motion.div 
          className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-2 md:grid-cols-4 w-full"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <motion.div variants={staggerItem} className="min-w-0 overflow-hidden">
            <div className="kpi-card kpi-card-mint p-3 sm:p-4 min-w-0 overflow-hidden">
              <span className="text-[10px] sm:text-xs text-muted-foreground block truncate">Total Cohorts</span>
              <span className="text-sm sm:text-base md:text-lg font-bold block truncate">{cohortData.length}</span>
            </div>
          </motion.div>
          <motion.div variants={staggerItem} className="min-w-0 overflow-hidden">
            <div className="kpi-card kpi-card-lavender p-3 sm:p-4 min-w-0 overflow-hidden">
              <span className="text-[10px] sm:text-xs text-muted-foreground block truncate">Avg Ret. P0</span>
              <span className="text-sm sm:text-base md:text-lg font-bold block truncate">{avgPeriod0.toFixed(1)}%</span>
            </div>
          </motion.div>
          <motion.div variants={staggerItem} className="min-w-0 overflow-hidden">
            <div className="kpi-card kpi-card-peach p-3 sm:p-4 min-w-0 overflow-hidden">
              <span className="text-[10px] sm:text-xs text-muted-foreground block truncate">Avg Ret. P3</span>
              <span className="text-sm sm:text-base md:text-lg font-bold block truncate">{avgPeriod3.toFixed(1)}%</span>
            </div>
          </motion.div>
          <motion.div variants={staggerItem} className="min-w-0 overflow-hidden">
            <div className="kpi-card kpi-card-sky p-3 sm:p-4 min-w-0 overflow-hidden">
              <span className="text-[10px] sm:text-xs text-muted-foreground block truncate">Bucket</span>
              <span className="text-sm sm:text-base md:text-lg font-bold block truncate">{settings.cohortBucket === 'weekly' ? 'Mingguan' : 'Bulanan'}</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-medium">Periode:</span>
            <Select value={showPeriods} onValueChange={setShowPeriods}>
              <SelectTrigger className="w-[90px] sm:w-[100px] h-8 text-xs sm:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6">6 Periode</SelectItem>
                <SelectItem value="8">8 Periode</SelectItem>
                <SelectItem value="12">12 Periode</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground cursor-help">
                  <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Cara baca</span>
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="text-xs">Setiap baris = cohort (user yang signup di periode sama). Setiap kolom = periode setelah signup. Nilai = % user yang masih aktif di periode tersebut.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Retention Curve Chart */}
        {retentionCurveData.length > 0 && (
          <div className="dashboard-section min-w-0">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <h3 className="text-xs sm:text-sm font-semibold">Retention Curve (8 Cohort Terbaru)</h3>
            </div>
            <div className="h-[200px] sm:h-[250px] md:h-[300px] w-full min-w-0 chart-container-safe">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={retentionCurveData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis 
                    tick={{ fontSize: 10 }} 
                    stroke="hsl(var(--muted-foreground))" 
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    width={35}
                  />
                  <RechartsTooltip 
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '11px' }}
                    formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  {recentCohorts.map((cohort, idx) => (
                    <Line
                      key={cohort.cohortDate}
                      type="monotone"
                      dataKey={cohort.cohortName}
                      stroke={COHORT_COLORS[idx % COHORT_COLORS.length]}
                      strokeWidth={selectedCohort === cohort.cohortDate ? 3 : 1.5}
                      dot={false}
                      opacity={selectedCohort && selectedCohort !== cohort.cohortDate ? 0.3 : 1}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Heatmap Matrix - Mobile uses TableMobile */}
        <div className="dashboard-section min-w-0 max-w-full">
          <h3 className="text-xs sm:text-sm font-semibold mb-3 sm:mb-4">Retention Matrix</h3>
          
          {cohortData.length === 0 ? (
            <p className="text-center text-muted-foreground py-6 sm:py-8 text-xs sm:text-sm">
              Tidak ada data cohort. Pastikan ada events dengan event names yang dipilih sebagai "aktif" di Pengaturan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[10px] sm:text-xs">
                <thead>
                  <tr>
                    <th className="text-left p-1.5 sm:p-2 font-medium sticky left-0 bg-card z-10 min-w-[60px] sm:min-w-[80px]">Cohort</th>
                    <th className="text-center p-1.5 sm:p-2 font-medium bg-card min-w-[40px] sm:min-w-[50px]">Users</th>
                    {Array.from({ length: Math.min(periodsToShow, 8) }, (_, i) => (
                      <th key={i} className="text-center p-1.5 sm:p-2 font-medium min-w-[35px] sm:min-w-[50px] bg-card">P{i}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cohortData.map((cohort) => {
                    const isSelected = selectedCohort === cohort.cohortDate;
                    return (
                      <tr 
                        key={cohort.cohortDate}
                        className={cn(
                          'cursor-pointer transition-colors hover:bg-muted/30',
                          isSelected && 'bg-primary/5'
                        )}
                        onClick={() => setSelectedCohort(isSelected ? null : cohort.cohortDate)}
                      >
                        <td className={cn(
                          'p-1.5 sm:p-2 font-medium sticky left-0 bg-card z-10 text-[10px] sm:text-xs',
                          isSelected && 'text-primary'
                        )}>
                          {cohort.cohortName}
                        </td>
                        <td className="p-1.5 sm:p-2 text-center text-muted-foreground bg-card">
                          {cohort.userCount.toLocaleString('id-ID')}
                        </td>
                        {cohort.periods.slice(0, Math.min(periodsToShow, 8)).map((value, idx) => (
                          <td key={idx} className="p-0.5 sm:p-1">
                            <div className={cn(
                              'heatmap-cell transition-all duration-200 text-[9px] sm:text-xs py-1 px-1.5 sm:py-1.5 sm:px-2',
                              getHeatmapColor(value, isSelected)
                            )}>
                              {value >= 0 ? `${value.toFixed(0)}%` : '-'}
                            </div>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Legend */}
          <div className="flex items-center gap-2 sm:gap-4 mt-3 sm:mt-4 text-[10px] sm:text-xs text-muted-foreground flex-wrap">
            <span>Legend:</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-emerald-500" />
              <span>&gt;80%</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-amber-400" />
              <span>40-80%</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-rose-200" />
              <span>&lt;40%</span>
            </div>
          </div>
        </div>

        {/* Average Retention Over Time */}
        {avgRetention.length > 0 && (
          <div className="dashboard-section">
            <h3 className="text-xs sm:text-sm font-semibold mb-3 sm:mb-4">Rata-rata Retention Per Periode</h3>
            <div className="h-[150px] sm:h-[180px] md:h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={avgRetention}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis 
                    tick={{ fontSize: 10 }} 
                    stroke="hsl(var(--muted-foreground))" 
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    width={35}
                  />
                  <RechartsTooltip 
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '11px' }}
                    formatter={(value: number) => [`${value.toFixed(1)}%`, 'Avg Retention']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="average" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2} 
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
