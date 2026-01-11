// metrics.ts - hitung semua metrik dashboard
// retention, revenue, ARPU, churn, cohort analysis, dll

import type { User, Event, Recommendation, AppSettings, GlobalFilters } from './types';

// ==================== HELPER FUNCTIONS ====================

// filter events berdasarkan date range
export function filterEventsByDateRange(
  events: Event[],
  startDate: string | null,
  endDate: string | null
): Event[] {
  if (!startDate && !endDate) return events;
  
  return events.filter((event) => {
    const eventDate = event.event_time.split('T')[0];
    if (startDate && eventDate < startDate) return false;
    if (endDate && eventDate > endDate) return false;
    return true;
  });
}

// filter users berdasarkan segments
export function filterUsersBySegments(
  users: User[],
  filters: GlobalFilters
): User[] {
  return users.filter((user) => {
    if (filters.channels.length > 0 && !filters.channels.includes(user.channel || '')) return false;
    if (filters.regions.length > 0 && !filters.regions.includes(user.region || '')) return false;
    if (filters.plans.length > 0 && !filters.plans.includes(user.plan || '')) return false;
    if (filters.segments.length > 0 && !filters.segments.includes(user.segment || '')) return false;
    return true;
  });
}

// get unique values dari array of users
export function getUniqueValues(users: User[], field: keyof User): string[] {
  const values = new Set<string>();
  for (const user of users) {
    const value = user[field];
    if (value) values.add(value as string);
  }
  return Array.from(values).sort();
}

// get unique event names
export function getUniqueEventNames(events: Event[]): string[] {
  const names = new Set<string>();
  for (const event of events) {
    names.add(event.event_name);
  }
  return Array.from(names).sort();
}

// get unique platforms
export function getUniquePlatforms(events: Event[]): string[] {
  const platforms = new Set<string>();
  for (const event of events) {
    if (event.platform) platforms.add(event.platform);
  }
  return Array.from(platforms).sort();
}

// ==================== KPI CALCULATIONS ====================

export interface KPIMetrics {
  totalUsers: number;
  activeUsers: number;
  churnedUsers: number;
  totalRevenue: number;
  arpu: number;
  newSignups: number;
  avgEventsPerUser: number;
}

export function calculateKPIs(
  users: User[],
  events: Event[],
  settings: AppSettings,
  filters: GlobalFilters
): KPIMetrics {
  // filter users by segments
  const filteredUsers = filterUsersBySegments(users, filters);
  const filteredUserIds = new Set(filteredUsers.map(u => u.user_id));
  
  // filter events by date range and user filter
  let filteredEvents = filterEventsByDateRange(events, filters.dateRange.start, filters.dateRange.end);
  filteredEvents = filteredEvents.filter(e => filteredUserIds.has(e.user_id));
  
  // total users
  const totalUsers = filteredUsers.length;
  
  // calculate active users (ada active event dalam active window)
  const now = new Date();
  const activeWindowStart = new Date(now);
  activeWindowStart.setDate(activeWindowStart.getDate() - settings.activeWindowDays);
  
  const activeUserIds = new Set<string>();
  for (const event of events) {
    if (!filteredUserIds.has(event.user_id)) continue;
    if (!settings.activeEventNames.includes(event.event_name)) continue;
    
    const eventDate = new Date(event.event_time);
    if (eventDate >= activeWindowStart && eventDate <= now) {
      activeUserIds.add(event.user_id);
    }
  }
  const activeUsers = activeUserIds.size;
  
  // calculate churned users (tidak ada active event dalam churn window)
  const churnWindowStart = new Date(now);
  churnWindowStart.setDate(churnWindowStart.getDate() - settings.churnWindowDays);
  
  const recentActiveUserIds = new Set<string>();
  for (const event of events) {
    if (!filteredUserIds.has(event.user_id)) continue;
    if (!settings.activeEventNames.includes(event.event_name)) continue;
    
    const eventDate = new Date(event.event_time);
    if (eventDate >= churnWindowStart && eventDate <= now) {
      recentActiveUserIds.add(event.user_id);
    }
  }
  const churnedUsers = filteredUsers.filter(u => !recentActiveUserIds.has(u.user_id)).length;
  
  // total revenue
  let totalRevenue = 0;
  for (const event of filteredEvents) {
    if (settings.revenueEventNames.includes(event.event_name)) {
      if (settings.excludeRefundEvents && event.event_name.toLowerCase().includes('refund')) {
        continue;
      }
      totalRevenue += event.revenue;
    }
  }
  
  // ARPU
  const arpu = activeUsers > 0 ? totalRevenue / activeUsers : 0;
  
  // new signups dalam date range
  let newSignups = 0;
  if (filters.dateRange.start && filters.dateRange.end) {
    for (const user of filteredUsers) {
      if (user.signup_date >= filters.dateRange.start && user.signup_date <= filters.dateRange.end) {
        newSignups++;
      }
    }
  } else {
    // default: signups dalam 30 hari terakhir
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    for (const user of filteredUsers) {
      if (user.signup_date >= thirtyDaysAgoStr) {
        newSignups++;
      }
    }
  }
  
  // avg events per user
  const userEventCounts = new Map<string, number>();
  for (const event of filteredEvents) {
    const count = userEventCounts.get(event.user_id) || 0;
    userEventCounts.set(event.user_id, count + 1);
  }
  const avgEventsPerUser = userEventCounts.size > 0 
    ? Array.from(userEventCounts.values()).reduce((a, b) => a + b, 0) / userEventCounts.size 
    : 0;
  
  return {
    totalUsers,
    activeUsers,
    churnedUsers,
    totalRevenue,
    arpu,
    newSignups,
    avgEventsPerUser
  };
}

// ==================== TIME SERIES ====================

export interface TimeSeriesPoint {
  date: string;
  value: number;
  label?: string;
}

export function calculateActiveUsersTrend(
  users: User[],
  events: Event[],
  settings: AppSettings,
  filters: GlobalFilters
): TimeSeriesPoint[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  const filteredUserIds = new Set(filteredUsers.map(u => u.user_id));
  
  // determine date range
  const endDate = filters.dateRange.end ? new Date(filters.dateRange.end) : new Date();
  const startDate = filters.dateRange.start 
    ? new Date(filters.dateRange.start) 
    : new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000); // 90 hari
  
  const points: TimeSeriesPoint[] = [];
  const bucketMs = filters.granularity === 'daily' ? 24 * 60 * 60 * 1000 :
                   filters.granularity === 'weekly' ? 7 * 24 * 60 * 60 * 1000 :
                   30 * 24 * 60 * 60 * 1000;
  
  for (let date = new Date(startDate); date <= endDate; date = new Date(date.getTime() + bucketMs)) {
    const bucketEnd = new Date(date.getTime() + bucketMs);
    const bucketStart = new Date(date.getTime() - settings.activeWindowDays * 24 * 60 * 60 * 1000);
    
    const activeUserIds = new Set<string>();
    for (const event of events) {
      if (!filteredUserIds.has(event.user_id)) continue;
      if (!settings.activeEventNames.includes(event.event_name)) continue;
      
      const eventDate = new Date(event.event_time);
      if (eventDate >= bucketStart && eventDate < bucketEnd) {
        activeUserIds.add(event.user_id);
      }
    }
    
    points.push({
      date: date.toISOString().split('T')[0],
      value: activeUserIds.size
    });
  }
  
  return points;
}

export function calculateRevenueTrend(
  users: User[],
  events: Event[],
  settings: AppSettings,
  filters: GlobalFilters
): TimeSeriesPoint[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  const filteredUserIds = new Set(filteredUsers.map(u => u.user_id));
  
  // determine date range
  const endDate = filters.dateRange.end ? new Date(filters.dateRange.end) : new Date();
  const startDate = filters.dateRange.start 
    ? new Date(filters.dateRange.start) 
    : new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000);
  
  const points: TimeSeriesPoint[] = [];
  const bucketMs = filters.granularity === 'daily' ? 24 * 60 * 60 * 1000 :
                   filters.granularity === 'weekly' ? 7 * 24 * 60 * 60 * 1000 :
                   30 * 24 * 60 * 60 * 1000;
  
  for (let date = new Date(startDate); date <= endDate; date = new Date(date.getTime() + bucketMs)) {
    const bucketEnd = new Date(date.getTime() + bucketMs);
    
    let revenue = 0;
    for (const event of events) {
      if (!filteredUserIds.has(event.user_id)) continue;
      if (!settings.revenueEventNames.includes(event.event_name)) continue;
      
      const eventDate = new Date(event.event_time);
      if (eventDate >= date && eventDate < bucketEnd) {
        revenue += event.revenue;
      }
    }
    
    points.push({
      date: date.toISOString().split('T')[0],
      value: revenue
    });
  }
  
  return points;
}

export function calculateSignupsTrend(
  users: User[],
  filters: GlobalFilters
): TimeSeriesPoint[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  
  // determine date range
  const endDate = filters.dateRange.end ? new Date(filters.dateRange.end) : new Date();
  const startDate = filters.dateRange.start 
    ? new Date(filters.dateRange.start) 
    : new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000);
  
  const points: TimeSeriesPoint[] = [];
  const bucketMs = filters.granularity === 'daily' ? 24 * 60 * 60 * 1000 :
                   filters.granularity === 'weekly' ? 7 * 24 * 60 * 60 * 1000 :
                   30 * 24 * 60 * 60 * 1000;
  
  for (let date = new Date(startDate); date <= endDate; date = new Date(date.getTime() + bucketMs)) {
    const bucketEnd = new Date(date.getTime() + bucketMs);
    const dateStr = date.toISOString().split('T')[0];
    const bucketEndStr = bucketEnd.toISOString().split('T')[0];
    
    let count = 0;
    for (const user of filteredUsers) {
      if (user.signup_date >= dateStr && user.signup_date < bucketEndStr) {
        count++;
      }
    }
    
    points.push({
      date: dateStr,
      value: count
    });
  }
  
  return points;
}

// ==================== COHORT RETENTION ====================

export interface CohortData {
  cohortName: string;
  cohortDate: string;
  userCount: number;
  periods: number[]; // retention % per period
}

export function calculateCohortRetention(
  users: User[],
  events: Event[],
  settings: AppSettings,
  filters: GlobalFilters
): CohortData[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  
  // group users by cohort
  const cohorts = new Map<string, User[]>();
  const bucketMs = settings.cohortBucket === 'weekly' 
    ? 7 * 24 * 60 * 60 * 1000 
    : 30 * 24 * 60 * 60 * 1000;
  
  for (const user of filteredUsers) {
    const signupDate = new Date(user.signup_date);
    // normalize ke awal bucket
    const bucketStart = settings.cohortBucket === 'weekly'
      ? new Date(signupDate.getTime() - signupDate.getDay() * 24 * 60 * 60 * 1000)
      : new Date(signupDate.getFullYear(), signupDate.getMonth(), 1);
    
    const cohortKey = bucketStart.toISOString().split('T')[0];
    const cohort = cohorts.get(cohortKey) || [];
    cohort.push(user);
    cohorts.set(cohortKey, cohort);
  }
  
  // calculate retention for each cohort
  const cohortData: CohortData[] = [];
  const now = new Date();
  
  const sortedCohorts = Array.from(cohorts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  
  // ambil N cohort terakhir
  const recentCohorts = sortedCohorts.slice(-settings.retentionHorizon);
  
  for (const [cohortDate, cohortUsers] of recentCohorts) {
    const userIds = new Set(cohortUsers.map(u => u.user_id));
    const cohortStart = new Date(cohortDate);
    
    // format nama cohort
    const cohortName = settings.cohortBucket === 'weekly'
      ? `W${Math.ceil((cohortStart.getDate()) / 7)} ${cohortStart.toLocaleDateString('id-ID', { month: 'short' })}`
      : cohortStart.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
    
    const periods: number[] = [];
    
    for (let i = 0; i <= settings.retentionHorizon; i++) {
      const periodStart = new Date(cohortStart.getTime() + i * bucketMs);
      const periodEnd = new Date(periodStart.getTime() + bucketMs);
      
      // skip future periods
      if (periodStart > now) {
        periods.push(-1); // indicate no data
        continue;
      }
      
      // count users active in this period
      const activeInPeriod = new Set<string>();
      for (const event of events) {
        if (!userIds.has(event.user_id)) continue;
        if (!settings.activeEventNames.includes(event.event_name)) continue;
        
        const eventDate = new Date(event.event_time);
        if (eventDate >= periodStart && eventDate < periodEnd) {
          activeInPeriod.add(event.user_id);
        }
      }
      
      const retentionPct = userIds.size > 0 
        ? (activeInPeriod.size / userIds.size) * 100 
        : 0;
      periods.push(Math.round(retentionPct * 10) / 10);
    }
    
    cohortData.push({
      cohortName,
      cohortDate,
      userCount: cohortUsers.length,
      periods
    });
  }
  
  return cohortData;
}

// ==================== SEGMENTATION ====================

export interface SegmentStats {
  dimension1: string;
  dimension2?: string;
  userCount: number;
  activeRate: number;
  churnRate: number;
  totalRevenue: number;
  arpu: number;
  avgEvents: number;
}

export function calculateSegmentation(
  users: User[],
  events: Event[],
  settings: AppSettings,
  filters: GlobalFilters,
  dimension1: keyof User,
  dimension2?: keyof User
): SegmentStats[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  let filteredEvents = filterEventsByDateRange(events, filters.dateRange.start, filters.dateRange.end);
  
  // group by dimensions
  const groups = new Map<string, User[]>();
  
  for (const user of filteredUsers) {
    const key1 = String(user[dimension1] || 'Tidak diketahui');
    const key2 = dimension2 ? String(user[dimension2] || 'Tidak diketahui') : undefined;
    const groupKey = dimension2 ? `${key1}|||${key2}` : key1;
    
    const group = groups.get(groupKey) || [];
    group.push(user);
    groups.set(groupKey, group);
  }
  
  // calculate stats for each group
  const stats: SegmentStats[] = [];
  const now = new Date();
  const activeWindowStart = new Date(now.getTime() - settings.activeWindowDays * 24 * 60 * 60 * 1000);
  const churnWindowStart = new Date(now.getTime() - settings.churnWindowDays * 24 * 60 * 60 * 1000);
  
  for (const [groupKey, groupUsers] of groups) {
    const [dim1, dim2] = groupKey.split('|||');
    const userIds = new Set(groupUsers.map(u => u.user_id));
    
    // calculate metrics
    const activeUserIds = new Set<string>();
    const recentActiveUserIds = new Set<string>();
    let totalRevenue = 0;
    const userEventCounts = new Map<string, number>();
    
    for (const event of filteredEvents) {
      if (!userIds.has(event.user_id)) continue;
      
      // count events
      const count = userEventCounts.get(event.user_id) || 0;
      userEventCounts.set(event.user_id, count + 1);
      
      // check active
      if (settings.activeEventNames.includes(event.event_name)) {
        const eventDate = new Date(event.event_time);
        if (eventDate >= activeWindowStart) {
          activeUserIds.add(event.user_id);
        }
        if (eventDate >= churnWindowStart) {
          recentActiveUserIds.add(event.user_id);
        }
      }
      
      // sum revenue
      if (settings.revenueEventNames.includes(event.event_name)) {
        totalRevenue += event.revenue;
      }
    }
    
    const userCount = groupUsers.length;
    const activeCount = activeUserIds.size;
    const churnedCount = userCount - recentActiveUserIds.size;
    
    stats.push({
      dimension1: dim1,
      dimension2: dim2,
      userCount,
      activeRate: userCount > 0 ? (activeCount / userCount) * 100 : 0,
      churnRate: userCount > 0 ? (churnedCount / userCount) * 100 : 0,
      totalRevenue,
      arpu: activeCount > 0 ? totalRevenue / activeCount : 0,
      avgEvents: userEventCounts.size > 0 
        ? Array.from(userEventCounts.values()).reduce((a, b) => a + b, 0) / userEventCounts.size 
        : 0
    });
  }
  
  // sort by user count descending
  stats.sort((a, b) => b.userCount - a.userCount);
  
  return stats;
}

// ==================== BREAKDOWN CHARTS ====================

export interface BreakdownItem {
  name: string;
  value: number;
  percentage: number;
}

export function calculateChannelBreakdown(
  users: User[],
  filters: GlobalFilters
): BreakdownItem[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  const counts = new Map<string, number>();
  
  for (const user of filteredUsers) {
    const channel = user.channel || 'Tidak diketahui';
    counts.set(channel, (counts.get(channel) || 0) + 1);
  }
  
  const total = filteredUsers.length;
  return Array.from(counts.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? (value / total) * 100 : 0
    }))
    .sort((a, b) => b.value - a.value);
}

export function calculateRegionBreakdown(
  users: User[],
  filters: GlobalFilters
): BreakdownItem[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  const counts = new Map<string, number>();
  
  for (const user of filteredUsers) {
    const region = user.region || 'Tidak diketahui';
    counts.set(region, (counts.get(region) || 0) + 1);
  }
  
  const total = filteredUsers.length;
  return Array.from(counts.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? (value / total) * 100 : 0
    }))
    .sort((a, b) => b.value - a.value);
}

export function calculatePlanBreakdown(
  users: User[],
  filters: GlobalFilters
): BreakdownItem[] {
  const filteredUsers = filterUsersBySegments(users, filters);
  const counts = new Map<string, number>();
  
  for (const user of filteredUsers) {
    const plan = user.plan || 'Tidak diketahui';
    counts.set(plan, (counts.get(plan) || 0) + 1);
  }
  
  const total = filteredUsers.length;
  return Array.from(counts.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? (value / total) * 100 : 0
    }))
    .sort((a, b) => b.value - a.value);
}

// ==================== USER DETAIL ====================

export interface UserDetail {
  user: User;
  lastActiveDate: string | null;
  totalEvents: number;
  totalRevenue: number;
  avgRevenuePerDay: number;
  events: Event[];
  recommendation: Recommendation | null;
}

export function getUserDetail(
  userId: string,
  users: User[],
  events: Event[],
  recommendations: Recommendation[]
): UserDetail | null {
  const user = users.find(u => u.user_id === userId);
  if (!user) return null;
  
  const userEvents = events
    .filter(e => e.user_id === userId)
    .sort((a, b) => new Date(b.event_time).getTime() - new Date(a.event_time).getTime());
  
  const lastActiveDate = userEvents.length > 0 ? userEvents[0].event_time.split('T')[0] : null;
  const totalRevenue = userEvents.reduce((sum, e) => sum + e.revenue, 0);
  
  // calculate avg revenue per active day
  const activeDays = new Set(userEvents.map(e => e.event_time.split('T')[0])).size;
  const avgRevenuePerDay = activeDays > 0 ? totalRevenue / activeDays : 0;
  
  const recommendation = recommendations.find(r => r.user_id === userId) || null;
  
  return {
    user,
    lastActiveDate,
    totalEvents: userEvents.length,
    totalRevenue,
    avgRevenuePerDay,
    events: userEvents,
    recommendation
  };
}

// ==================== INSIGHTS GENERATOR ====================

export interface Insight {
  type: 'positive' | 'negative' | 'neutral';
  title: string;
  description: string;
  metric?: string;
  change?: number;
}

export function generateInsights(
  users: User[],
  events: Event[],
  settings: AppSettings,
  filters: GlobalFilters
): Insight[] {
  const insights: Insight[] = [];
  const filteredUsers = filterUsersBySegments(users, filters);
  const filteredUserIds = new Set(filteredUsers.map(u => u.user_id));
  
  // current period KPIs
  const currentKPIs = calculateKPIs(users, events, settings, filters);
  
  // hitung periode sebelumnya buat perbandingan
  const now = new Date();
  const endDate = filters.dateRange.end ? new Date(filters.dateRange.end) : now;
  const startDate = filters.dateRange.start 
    ? new Date(filters.dateRange.start) 
    : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const periodLength = endDate.getTime() - startDate.getTime();
  const prevEndDate = new Date(startDate.getTime());
  const prevStartDate = new Date(startDate.getTime() - periodLength);
  
  const prevFilters: GlobalFilters = {
    ...filters,
    dateRange: {
      start: prevStartDate.toISOString().split('T')[0],
      end: prevEndDate.toISOString().split('T')[0]
    }
  };
  
  // filter events for previous period
  const prevEvents = filterEventsByDateRange(events, prevFilters.dateRange.start, prevFilters.dateRange.end);
  
  // revenue comparison
  let currentRevenue = 0;
  let prevRevenue = 0;
  
  const currentFilteredEvents = filterEventsByDateRange(events, filters.dateRange.start, filters.dateRange.end);
  
  for (const event of currentFilteredEvents) {
    if (!filteredUserIds.has(event.user_id)) continue;
    if (settings.revenueEventNames.includes(event.event_name)) {
      currentRevenue += event.revenue;
    }
  }
  
  for (const event of prevEvents) {
    if (!filteredUserIds.has(event.user_id)) continue;
    if (settings.revenueEventNames.includes(event.event_name)) {
      prevRevenue += event.revenue;
    }
  }
  
  if (prevRevenue > 0) {
    const revenueChange = ((currentRevenue - prevRevenue) / prevRevenue) * 100;
    if (Math.abs(revenueChange) >= 5) {
      insights.push({
        type: revenueChange > 0 ? 'positive' : 'negative',
        title: revenueChange > 0 ? 'Revenue Naik!' : 'Revenue Turun',
        description: `Revenue ${revenueChange > 0 ? 'naik' : 'turun'} ${Math.abs(revenueChange).toFixed(1)}% dibanding periode sebelumnya`,
        metric: 'revenue',
        change: revenueChange
      });
    }
  }
  
  // churn rate analysis
  const churnRate = currentKPIs.totalUsers > 0 
    ? (currentKPIs.churnedUsers / currentKPIs.totalUsers) * 100 
    : 0;
  
  if (churnRate > 30) {
    insights.push({
      type: 'negative',
      title: 'Churn Rate Tinggi',
      description: `${churnRate.toFixed(1)}% users sudah tidak aktif dalam ${settings.churnWindowDays} hari terakhir`,
      metric: 'churn',
      change: churnRate
    });
  } else if (churnRate < 10 && currentKPIs.totalUsers > 10) {
    insights.push({
      type: 'positive',
      title: 'Retention Bagus!',
      description: `Hanya ${churnRate.toFixed(1)}% users yang churn, retention sangat baik`,
      metric: 'churn',
      change: churnRate
    });
  }
  
  // segment analysis - find highest churn segment
  const segmentChurns = new Map<string, { total: number; churned: number }>();
  const churnWindowStart = new Date(now.getTime() - settings.churnWindowDays * 24 * 60 * 60 * 1000);
  
  // group users by segment
  for (const user of filteredUsers) {
    const segment = user.segment || 'Tidak diketahui';
    const stats = segmentChurns.get(segment) || { total: 0, churned: 0 };
    stats.total++;
    segmentChurns.set(segment, stats);
  }
  
  // check which users are churned per segment
  const recentActiveUserIds = new Set<string>();
  for (const event of events) {
    if (!settings.activeEventNames.includes(event.event_name)) continue;
    const eventDate = new Date(event.event_time);
    if (eventDate >= churnWindowStart) {
      recentActiveUserIds.add(event.user_id);
    }
  }
  
  for (const user of filteredUsers) {
    if (!recentActiveUserIds.has(user.user_id)) {
      const segment = user.segment || 'Tidak diketahui';
      const stats = segmentChurns.get(segment)!;
      stats.churned++;
    }
  }
  
  // find highest churn segment
  let highestChurnSegment = '';
  let highestChurnRate = 0;
  
  for (const [segment, stats] of segmentChurns) {
    if (stats.total < 5) continue; // skip small segments
    const rate = (stats.churned / stats.total) * 100;
    if (rate > highestChurnRate) {
      highestChurnRate = rate;
      highestChurnSegment = segment;
    }
  }
  
  if (highestChurnSegment && highestChurnRate > 40) {
    insights.push({
      type: 'negative',
      title: `Churn Segmen "${highestChurnSegment}" Tertinggi`,
      description: `Segmen ${highestChurnSegment} punya churn rate ${highestChurnRate.toFixed(1)}%, perlu perhatian khusus`,
      metric: 'segment_churn'
    });
  }
  
  // channel ARPU analysis
  const channelRevenue = new Map<string, { revenue: number; activeUsers: Set<string> }>();
  
  for (const event of currentFilteredEvents) {
    if (!filteredUserIds.has(event.user_id)) continue;
    
    const user = filteredUsers.find(u => u.user_id === event.user_id);
    const channel = user?.channel || 'Tidak diketahui';
    
    const stats = channelRevenue.get(channel) || { revenue: 0, activeUsers: new Set<string>() };
    
    if (settings.revenueEventNames.includes(event.event_name)) {
      stats.revenue += event.revenue;
    }
    
    if (settings.activeEventNames.includes(event.event_name)) {
      stats.activeUsers.add(event.user_id);
    }
    
    channelRevenue.set(channel, stats);
  }
  
  let bestChannel = '';
  let bestARPU = 0;
  
  for (const [channel, stats] of channelRevenue) {
    if (stats.activeUsers.size < 3) continue;
    const arpu = stats.revenue / stats.activeUsers.size;
    if (arpu > bestARPU) {
      bestARPU = arpu;
      bestChannel = channel;
    }
  }
  
  if (bestChannel && bestARPU > 0) {
    const formatCurrency = (value: number) => 
      new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
    
    insights.push({
      type: 'positive',
      title: `Channel "${bestChannel}" ARPU Tertinggi`,
      description: `Channel ${bestChannel} punya ARPU ${formatCurrency(bestARPU)}, fokuskan akuisisi di channel ini`,
      metric: 'channel_arpu'
    });
  }
  
  // active users trend insight
  if (currentKPIs.activeUsers > 0 && currentKPIs.totalUsers > 0) {
    const activeRate = (currentKPIs.activeUsers / currentKPIs.totalUsers) * 100;
    if (activeRate >= 50) {
      insights.push({
        type: 'positive',
        title: 'Engagement Tinggi',
        description: `${activeRate.toFixed(1)}% users aktif dalam ${settings.activeWindowDays} hari terakhir`,
        metric: 'active_rate',
        change: activeRate
      });
    } else if (activeRate < 20) {
      insights.push({
        type: 'negative',
        title: 'Engagement Rendah',
        description: `Hanya ${activeRate.toFixed(1)}% users yang aktif, perlu strategi reaktivasi`,
        metric: 'active_rate',
        change: activeRate
      });
    }
  }
  
  // new signups insight
  if (currentKPIs.newSignups > 0) {
    // compare with previous period signups
    let prevSignups = 0;
    for (const user of filteredUsers) {
      if (user.signup_date >= prevStartDate.toISOString().split('T')[0] && 
          user.signup_date < prevEndDate.toISOString().split('T')[0]) {
        prevSignups++;
      }
    }
    
    if (prevSignups > 0) {
      const signupChange = ((currentKPIs.newSignups - prevSignups) / prevSignups) * 100;
      if (Math.abs(signupChange) >= 10) {
        insights.push({
          type: signupChange > 0 ? 'positive' : 'negative',
          title: signupChange > 0 ? 'Signup Meningkat' : 'Signup Menurun',
          description: `New signups ${signupChange > 0 ? 'naik' : 'turun'} ${Math.abs(signupChange).toFixed(0)}% dari periode sebelumnya`,
          metric: 'signups',
          change: signupChange
        });
      }
    }
  }
  
  // limit to top 4 most relevant insights
  return insights.slice(0, 4);
}
