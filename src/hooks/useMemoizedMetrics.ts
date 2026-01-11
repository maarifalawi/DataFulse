// useMemoizedMetrics.ts - Memoized metrics calculations untuk performa optimal

import { useMemo } from 'react';
import type { User, Event, Recommendation, AppSettings, GlobalFilters } from '@/lib/types';

// Memoized user lookup map
export function useUserMap(users: User[]) {
  return useMemo(() => {
    const map = new Map<string, User>();
    users.forEach(user => map.set(user.user_id, user));
    return map;
  }, [users]);
}

// Memoized events grouped by user
export function useEventsByUser(events: Event[]) {
  return useMemo(() => {
    const map = new Map<string, Event[]>();
    events.forEach(event => {
      const existing = map.get(event.user_id) || [];
      existing.push(event);
      map.set(event.user_id, existing);
    });
    return map;
  }, [events]);
}

// Memoized unique values for filters
export function useUniqueValues(users: User[], events: Event[]) {
  return useMemo(() => {
    const channels = new Set<string>();
    const regions = new Set<string>();
    const plans = new Set<string>();
    const segments = new Set<string>();
    const platforms = new Set<string>();
    const eventNames = new Set<string>();

    users.forEach(user => {
      if (user.channel) channels.add(user.channel);
      if (user.region) regions.add(user.region);
      if (user.plan) plans.add(user.plan);
      if (user.segment) segments.add(user.segment);
    });

    events.forEach(event => {
      if (event.platform) platforms.add(event.platform);
      if (event.event_name) eventNames.add(event.event_name);
    });

    return {
      channels: Array.from(channels).sort(),
      regions: Array.from(regions).sort(),
      plans: Array.from(plans).sort(),
      segments: Array.from(segments).sort(),
      platforms: Array.from(platforms).sort(),
      eventNames: Array.from(eventNames).sort(),
    };
  }, [users, events]);
}

// Memoized filtered users based on global filters
export function useFilteredUsers(users: User[], filters: GlobalFilters) {
  return useMemo(() => {
    return users.filter(user => {
      if (filters.channels.length > 0 && user.channel && !filters.channels.includes(user.channel)) {
        return false;
      }
      if (filters.regions.length > 0 && user.region && !filters.regions.includes(user.region)) {
        return false;
      }
      if (filters.plans.length > 0 && user.plan && !filters.plans.includes(user.plan)) {
        return false;
      }
      if (filters.segments.length > 0 && user.segment && !filters.segments.includes(user.segment)) {
        return false;
      }
      if (filters.dateRange.start && user.signup_date < filters.dateRange.start) {
        return false;
      }
      if (filters.dateRange.end && user.signup_date > filters.dateRange.end) {
        return false;
      }
      return true;
    });
  }, [users, filters]);
}

// Memoized filtered events based on global filters and user set
export function useFilteredEvents(events: Event[], filters: GlobalFilters, userIds?: Set<string>) {
  return useMemo(() => {
    return events.filter(event => {
      if (userIds && !userIds.has(event.user_id)) {
        return false;
      }
      if (filters.platforms.length > 0 && event.platform && !filters.platforms.includes(event.platform)) {
        return false;
      }
      if (filters.dateRange.start) {
        const eventDate = event.event_time.split('T')[0];
        if (eventDate < filters.dateRange.start) return false;
      }
      if (filters.dateRange.end) {
        const eventDate = event.event_time.split('T')[0];
        if (eventDate > filters.dateRange.end) return false;
      }
      return true;
    });
  }, [events, filters, userIds]);
}

// Memoized KPI calculations
export function useKPIMetrics(
  users: User[],
  events: Event[],
  settings: AppSettings
) {
  return useMemo(() => {
    const now = new Date();
    const activeThreshold = new Date(now.getTime() - settings.activeWindowDays * 24 * 60 * 60 * 1000);
    const churnThreshold = new Date(now.getTime() - settings.churnWindowDays * 24 * 60 * 60 * 1000);

    // Group events by user
    const eventsByUser = new Map<string, Event[]>();
    events.forEach(event => {
      const existing = eventsByUser.get(event.user_id) || [];
      existing.push(event);
      eventsByUser.set(event.user_id, existing);
    });

    let activeUsers = 0;
    let churnedUsers = 0;
    let totalRevenue = 0;
    const revenueByChannel = new Map<string, number>();

    users.forEach(user => {
      const userEvents = eventsByUser.get(user.user_id) || [];
      const activeEvents = userEvents.filter(e => 
        settings.activeEventNames.includes(e.event_name) &&
        new Date(e.event_time) >= activeThreshold
      );

      if (activeEvents.length > 0) {
        activeUsers++;
      } else {
        const lastEvent = userEvents
          .filter(e => settings.activeEventNames.includes(e.event_name))
          .sort((a, b) => new Date(b.event_time).getTime() - new Date(a.event_time).getTime())[0];
        
        if (!lastEvent || new Date(lastEvent.event_time) < churnThreshold) {
          churnedUsers++;
        }
      }

      // Calculate revenue
      const userRevenue = userEvents
        .filter(e => settings.revenueEventNames.includes(e.event_name))
        .reduce((sum, e) => sum + e.revenue, 0);
      totalRevenue += userRevenue;

      if (user.channel && userRevenue > 0) {
        revenueByChannel.set(
          user.channel,
          (revenueByChannel.get(user.channel) || 0) + userRevenue
        );
      }
    });

    const activeRate = users.length > 0 ? (activeUsers / users.length) * 100 : 0;
    const churnRate = users.length > 0 ? (churnedUsers / users.length) * 100 : 0;
    const arpu = users.length > 0 ? totalRevenue / users.length : 0;

    return {
      totalUsers: users.length,
      activeUsers,
      activeRate,
      churnedUsers,
      churnRate,
      totalRevenue,
      arpu,
      revenueByChannel: Object.fromEntries(revenueByChannel),
    };
  }, [users, events, settings]);
}
