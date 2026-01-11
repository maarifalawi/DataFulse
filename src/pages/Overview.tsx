// Overview.tsx - halaman dashboard utama dengan KPI, charts, insights, dan pull-to-refresh

import { useNavigate } from 'react-router-dom';
import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Users, Activity, UserX, DollarSign, TrendingUp, TrendingDown, Upload, Lightbulb, AlertCircle, CheckCircle2 } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { KPICard } from '@/components/common/KPICard';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PullToRefreshIndicator } from '@/components/common/PullToRefresh';
import { Badge } from '@/components/ui/badge';
import { formatCurrencyCompact } from '@/lib/utils';
import { useApp } from '@/contexts/AppContext';
import { useGlobalFilters } from '@/hooks/useGlobalFilters';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useIsMobile } from '@/hooks/use-mobile';
import { calculateKPIs, calculateActiveUsersTrend, calculateRevenueTrend, calculateChannelBreakdown, generateInsights, type Insight } from '@/lib/metrics';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { staggerContainer, staggerItem } from '@/components/common/PageTransition';

function InsightCard({ insight }: { insight: Insight }) {
  const iconMap = {
    positive: CheckCircle2,
    negative: AlertCircle,
    neutral: Lightbulb
  };
  const Icon = iconMap[insight.type];
  
  const colorMap = {
    positive: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    negative: 'text-rose-600 bg-rose-50 border-rose-200',
    neutral: 'text-sky-600 bg-sky-50 border-sky-200'
  };

  return (
    <div className={`flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-lg border ${colorMap[insight.type]}`}>
      <Icon className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <h4 className="font-medium text-xs sm:text-sm line-clamp-1">{insight.title}</h4>
        <p className="text-[10px] sm:text-xs opacity-80 mt-0.5 line-clamp-2">{insight.description}</p>
      </div>
      {insight.change !== undefined && (
        <div className="flex items-center gap-1 flex-shrink-0">
          {insight.change > 0 ? (
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-600" />
          ) : (
            <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4 text-rose-600" />
          )}
          <span className={`text-[10px] sm:text-xs font-medium ${insight.change > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {insight.change > 0 ? '+' : ''}{insight.change.toFixed(1)}%
          </span>
        </div>
      )}
    </div>
  );
}

export default function Overview() {
  const navigate = useNavigate();
  const { isLoading, dataLoaded, settings, filters, refreshData } = useApp();
  const { users, events, filterStats } = useGlobalFilters();
  const isMobile = useIsMobile();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = useCallback(async () => {
    // Simulate refresh - in real app this would fetch new data
    await new Promise(resolve => setTimeout(resolve, 800));
    setRefreshKey(k => k + 1);
    if (refreshData) refreshData();
  }, [refreshData]);

  const { containerRef, isPulling, isRefreshing, pullDistance, progress, style } = usePullToRefresh({
    onRefresh: handleRefresh,
    disabled: !isMobile || !dataLoaded
  });

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        <TopBar title="Overview" />
        <LoadingSkeleton variant="kpi" count={4} />
        <LoadingSkeleton variant="chart" />
      </div>
    );
  }

  if (!dataLoaded) {
    return (
      <div className="min-h-screen">
        <TopBar title="Overview" />
        <EmptyState
          icon={Upload}
          title="Belum ada data"
          description="Upload data users dan events untuk mulai menganalisis retention, revenue, dan targeting."
          action={{ label: 'Upload Data', onClick: () => navigate('/upload') }}
          secondaryAction={{ label: 'Gunakan Data Contoh', onClick: () => navigate('/upload?demo=true') }}
        />
      </div>
    );
  }

  const kpis = calculateKPIs(users, events, settings, filters);
  const activeUsersTrend = calculateActiveUsersTrend(users, events, settings, filters);
  const revenueTrend = calculateRevenueTrend(users, events, settings, filters);
  const channelBreakdown = calculateChannelBreakdown(users, filters);
  const insights = generateInsights(users, events, settings, filters);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
  };

  const formatCurrencyForCard = (value: number) => formatCurrencyCompact(value);

  return (
    <div className="min-h-screen relative w-full max-w-full overflow-x-hidden" ref={containerRef}>
      <TopBar title="Overview" />
      
      {/* Pull to Refresh Indicator */}
      <PullToRefreshIndicator 
        pullDistance={pullDistance} 
        isRefreshing={isRefreshing} 
        progress={progress} 
      />
      
      <div 
        className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-6 w-full max-w-full overflow-x-hidden"
        style={style}
      >
        {/* Filter Stats Banner */}
        {filterStats.isFiltered && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center gap-2 p-2.5 sm:p-3 bg-primary/5 rounded-lg border border-primary/20"
          >
            <Badge variant="secondary" className="text-xs">{filterStats.totalActiveFilters} filter</Badge>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">
              {filterStats.filteredUserCount.toLocaleString('id-ID')} / {filterStats.originalUserCount.toLocaleString('id-ID')} users
              <span className="hidden sm:inline"> ({filterStats.userReduction}% tersaring)</span>
            </span>
          </motion.div>
        )}

        {/* KPI Cards */}
        <motion.div 
          className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-2 md:grid-cols-4 w-full"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          key={refreshKey}
        >
          <motion.div variants={staggerItem} className="min-w-0">
            <KPICard
              title="Total Users"
              value={kpis.totalUsers.toLocaleString('id-ID')}
              icon={Users}
              variant="mint"
            />
          </motion.div>
          <motion.div variants={staggerItem} className="min-w-0">
            <KPICard
              title="Active Users"
              value={kpis.activeUsers.toLocaleString('id-ID')}
              subtitle={`${settings.activeWindowDays}d terakhir`}
              icon={Activity}
              variant="lavender"
            />
          </motion.div>
          <motion.div variants={staggerItem} className="min-w-0">
            <KPICard
              title="Churned"
              value={kpis.churnedUsers.toLocaleString('id-ID')}
              subtitle={`>${settings.churnWindowDays}d inaktif`}
              icon={UserX}
              variant="peach"
            />
          </motion.div>
          <motion.div variants={staggerItem} className="min-w-0">
            <KPICard
              title="Revenue"
              value={formatCurrencyForCard(kpis.totalRevenue)}
              icon={DollarSign}
              variant="sky"
            />
          </motion.div>
        </motion.div>

        {/* Secondary KPIs */}
        <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-2 md:grid-cols-3 w-full">
          <div className="min-w-0">
            <KPICard
              title="ARPU"
              value={formatCurrencyForCard(kpis.arpu)}
              subtitle="Per User"
            />
          </div>
          <div className="min-w-0">
            <KPICard
              title="Signups"
              value={kpis.newSignups.toLocaleString('id-ID')}
              subtitle="Periode ini"
            />
          </div>
          <div className="min-w-0 col-span-2 md:col-span-1">
            <KPICard
              title="Events"
              value={kpis.avgEventsPerUser.toFixed(1)}
              subtitle="Per User"
            />
          </div>
        </div>

        {/* Insights Panel */}
        {insights.length > 0 && (
          <motion.div 
            className="dashboard-section"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
              <h3 className="text-xs sm:text-sm font-semibold">Insights & Analisis</h3>
            </div>
            <div className="grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-2">
              {insights.map((insight, idx) => (
                <InsightCard key={idx} insight={insight} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Charts */}
        <div className="grid gap-3 sm:gap-4 md:gap-6 grid-cols-1 lg:grid-cols-2 w-full">
          {/* Active Users Trend */}
          <div className="dashboard-section overflow-hidden">
            <h3 className="text-xs sm:text-sm font-semibold mb-3 sm:mb-4">Tren Active Users</h3>
            <div className="h-[160px] sm:h-[200px] md:h-[250px] w-full overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeUsersTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" width={35} />
                  <Tooltip 
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: '11px' }}
                    formatter={(value: number) => [value.toLocaleString('id-ID'), 'Active Users']}
                  />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue Trend */}
          <div className="dashboard-section overflow-hidden">
            <h3 className="text-xs sm:text-sm font-semibold mb-3 sm:mb-4">Tren Revenue</h3>
            <div className="h-[160px] sm:h-[200px] md:h-[250px] w-full overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" width={40} tickFormatter={(v) => `${(v/1000000).toFixed(0)}jt`} />
                  <Tooltip 
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: '11px' }}
                    formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                  />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Channel Breakdown */}
          <div className="dashboard-section lg:col-span-2 overflow-hidden">
            <h3 className="text-xs sm:text-sm font-semibold mb-3 sm:mb-4">Distribusi Channel</h3>
            <div className="h-[140px] sm:h-[160px] md:h-[200px] w-full overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelBreakdown.slice(0, 6)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" width={55} />
                  <Tooltip 
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: '11px' }}
                    formatter={(value: number) => [value.toLocaleString('id-ID'), 'Users']}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
