// UserDetail.tsx - halaman detail per user (responsive)

import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Calendar, MapPin, Tag, Activity, DollarSign, Clock, Copy } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { KPICard } from '@/components/common/KPICard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { getUserDetail } from '@/lib/metrics';
import { exportUserEvents } from '@/lib/export';
import { toast } from '@/hooks/use-toast';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useState, useMemo } from 'react';
import { staggerContainer, staggerItem } from '@/components/common/PageTransition';

export default function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { users, events, recommendations, updateRecommendation, dataLoaded, isLoading } = useApp();
  
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen">
        <TopBar title="Detail User" />
        <div className="p-3 sm:p-4 md:p-6 space-y-4">
          <LoadingSkeleton variant="profile" />
          <LoadingSkeleton variant="kpi" count={4} />
          <LoadingSkeleton variant="chart" />
          <LoadingSkeleton variant="timeline" count={5} />
        </div>
      </div>
    );
  }

  if (!dataLoaded || !userId) {
    return (
      <div className="min-h-screen">
        <TopBar title="Detail User" />
        <EmptyState 
          icon={User} 
          title="User tidak ditemukan" 
          description="Pastikan data sudah diupload dan user ID valid."
          action={{ label: 'Kembali', onClick: () => navigate(-1) }}
        />
      </div>
    );
  }

  const detail = getUserDetail(userId, users, events, recommendations);

  if (!detail) {
    return (
      <div className="min-h-screen">
        <TopBar title="Detail User" />
        <EmptyState 
          icon={User} 
          title="User tidak ditemukan" 
          description={`User dengan ID "${userId}" tidak ada dalam dataset.`}
          action={{ label: 'Kembali', onClick: () => navigate(-1) }}
        />
      </div>
    );
  }

  const { user, lastActiveDate, totalEvents, totalRevenue, avgRevenuePerDay, events: userEvents, recommendation } = detail;
  const eventNames = [...new Set(userEvents.map(e => e.event_name))];
  const filteredEvents = eventFilter === 'all' ? userEvents : userEvents.filter(e => e.event_name === eventFilter);
  const paginatedEvents = filteredEvents.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filteredEvents.length / pageSize);

  const eventsPerDay = useMemo(() => {
    const counts = new Map<string, number>();
    userEvents.forEach(e => {
      const date = e.event_time.split('T')[0];
      counts.set(date, (counts.get(date) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([date, count]) => ({ date: date.slice(5), count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);
  }, [userEvents]);

  const revenuePerDay = useMemo(() => {
    const sums = new Map<string, number>();
    userEvents.forEach(e => {
      if (e.revenue > 0) {
        const date = e.event_time.split('T')[0];
        sums.set(date, (sums.get(date) || 0) + e.revenue);
      }
    });
    return Array.from(sums.entries())
      .map(([date, revenue]) => ({ date: date.slice(5), revenue }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);
  }, [userEvents]);

  const formatCurrency = (v: number) => 
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v);

  const copyUserId = () => {
    navigator.clipboard.writeText(userId);
    toast({ title: 'User ID disalin' });
  };

  const handleExport = () => exportUserEvents(userId, filteredEvents);

  return (
    <div className="min-h-screen">
      <TopBar title="Detail User" onExport={handleExport} />
      
      <motion.div 
        className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-6"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {/* Back button */}
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1.5 -ml-2">
          <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> 
          <span className="text-xs sm:text-sm">Kembali</span>
        </Button>

        {/* User Profile Card */}
        <motion.div variants={staggerItem} className="dashboard-section">
          <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <User className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-xl font-bold font-mono truncate">{userId}</h2>
                  <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0" onClick={copyUserId}>
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 sm:gap-3 mt-1 sm:mt-2 text-[10px] sm:text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> {user.signup_date}
                  </span>
                  {user.region && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> {user.region}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2 sm:ml-auto">
              {user.channel && <Badge variant="outline" className="text-[10px] sm:text-xs">{user.channel}</Badge>}
              {user.plan && <Badge variant="secondary" className="text-[10px] sm:text-xs">{user.plan}</Badge>}
              {user.segment && <Badge className="badge-mint text-[10px] sm:text-xs">{user.segment}</Badge>}
            </div>
          </div>
        </motion.div>

        {/* Recommendation Status */}
        {recommendation && (
          <motion.div variants={staggerItem} className="dashboard-section bg-accent/30">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-semibold flex items-center gap-2 text-sm sm:text-base">
                  <Tag className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Rekomendasi Aktif
                </h3>
                <p className="text-[10px] sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 line-clamp-2">{recommendation.reason}</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                <Badge variant="secondary" className="text-[10px] sm:text-sm">{recommendation.action}</Badge>
                <Select 
                  value={recommendation.status}
                  onValueChange={(v: any) => updateRecommendation(userId, { status: v })}
                >
                  <SelectTrigger className="w-[100px] sm:w-[130px] h-7 sm:h-9 text-xs sm:text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="belum_ditarget">Belum</SelectItem>
                    <SelectItem value="sudah_ditarget">Sudah</SelectItem>
                    <SelectItem value="ditolak">Ditolak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Mini KPIs */}
        <motion.div variants={staggerItem} className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-2 md:grid-cols-4">
          <KPICard title="Last Active" value={lastActiveDate || '-'} icon={Clock} variant="lavender" />
          <KPICard title="Events" value={totalEvents.toLocaleString('id-ID')} icon={Activity} variant="mint" />
          <KPICard title="Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} variant="peach" />
          <KPICard title="Avg/Day" value={formatCurrency(avgRevenuePerDay)} icon={DollarSign} variant="sky" />
        </motion.div>

        {/* Mini Charts */}
        <div className="grid gap-3 sm:gap-4 md:gap-6 grid-cols-1 lg:grid-cols-2">
          {eventsPerDay.length > 0 && (
            <motion.div variants={staggerItem} className="dashboard-section">
              <h3 className="text-xs sm:text-sm font-semibold mb-2 sm:mb-4">Events (14d)</h3>
              <div className="h-[120px] sm:h-[150px] md:h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={eventsPerDay}>
                    <XAxis dataKey="date" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" width={25} />
                    <Tooltip 
                      contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: '11px' }}
                      formatter={(v: number) => [v, 'Events']}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {revenuePerDay.length > 0 && (
            <motion.div variants={staggerItem} className="dashboard-section">
              <h3 className="text-xs sm:text-sm font-semibold mb-2 sm:mb-4">Revenue (14d)</h3>
              <div className="h-[120px] sm:h-[150px] md:h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenuePerDay}>
                    <XAxis dataKey="date" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" width={30} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip 
                      contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: '11px' }}
                      formatter={(v: number) => [formatCurrency(v), 'Revenue']}
                    />
                    <Line type="monotone" dataKey="revenue" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </div>

        {/* Events Timeline */}
        <motion.div variants={staggerItem} className="dashboard-section">
          <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-semibold">Timeline Events</h3>
            <Select value={eventFilter} onValueChange={setEventFilter}>
              <SelectTrigger className="w-[120px] sm:w-[160px] h-7 sm:h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua</SelectItem>
                {eventNames.slice(0, 10).map(name => (
                  <SelectItem key={name} value={name}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            {paginatedEvents.map((event, idx) => (
              <div 
                key={`${event.event_time}-${idx}`}
                className="flex items-center gap-2 sm:gap-4 p-2 sm:p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="text-[9px] sm:text-xs text-muted-foreground w-[70px] sm:w-[100px] shrink-0">
                  {new Date(event.event_time).toLocaleString('id-ID', { 
                    day: '2-digit', 
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
                <Badge variant="outline" className="shrink-0 text-[9px] sm:text-xs">{event.event_name}</Badge>
                {event.revenue > 0 && (
                  <span className="text-[10px] sm:text-sm font-medium text-success ml-auto">{formatCurrency(event.revenue)}</span>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-3 sm:mt-4">
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                Prev
              </Button>
              <span className="text-[10px] sm:text-sm text-muted-foreground">
                {page}/{totalPages}
              </span>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                Next
              </Button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
