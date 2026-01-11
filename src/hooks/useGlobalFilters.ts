// useGlobalFilters.ts - Custom hook untuk menggunakan global filters dengan data yang sudah difilter

import { useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import type { User, Event, Recommendation } from '@/lib/types';

export function useGlobalFilters() {
  const { users, events, recommendations, filters, settings } = useApp();

  // Filter users berdasarkan global filters
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // Filter by channels
      if (filters.channels.length > 0 && (!user.channel || !filters.channels.includes(user.channel))) {
        return false;
      }
      // Filter by regions
      if (filters.regions.length > 0 && (!user.region || !filters.regions.includes(user.region))) {
        return false;
      }
      // Filter by plans
      if (filters.plans.length > 0 && (!user.plan || !filters.plans.includes(user.plan))) {
        return false;
      }
      // Filter by segments
      if (filters.segments.length > 0 && (!user.segment || !filters.segments.includes(user.segment))) {
        return false;
      }
      // Filter by signup date range
      if (filters.dateRange.start && user.signup_date < filters.dateRange.start) {
        return false;
      }
      if (filters.dateRange.end && user.signup_date > filters.dateRange.end) {
        return false;
      }
      return true;
    });
  }, [users, filters]);

  // Get set of filtered user IDs for quick lookup
  const filteredUserIds = useMemo(() => {
    return new Set(filteredUsers.map(u => u.user_id));
  }, [filteredUsers]);

  // Filter events berdasarkan filtered users dan filter tambahan
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      // Must belong to filtered user
      if (!filteredUserIds.has(event.user_id)) {
        return false;
      }
      // Filter by platforms
      if (filters.platforms.length > 0 && (!event.platform || !filters.platforms.includes(event.platform))) {
        return false;
      }
      // Filter by event date range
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
  }, [events, filteredUserIds, filters]);

  // Filter recommendations berdasarkan filtered users
  const filteredRecommendations = useMemo(() => {
    return recommendations.filter(rec => filteredUserIds.has(rec.user_id));
  }, [recommendations, filteredUserIds]);

  // Stats tentang filter
  const filterStats = useMemo(() => {
    const totalActiveFilters = 
      filters.channels.length +
      filters.regions.length +
      filters.plans.length +
      filters.segments.length +
      filters.platforms.length +
      (filters.dateRange.start || filters.dateRange.end ? 1 : 0);

    return {
      totalActiveFilters,
      originalUserCount: users.length,
      filteredUserCount: filteredUsers.length,
      originalEventCount: events.length,
      filteredEventCount: filteredEvents.length,
      originalRecCount: recommendations.length,
      filteredRecCount: filteredRecommendations.length,
      userReduction: users.length > 0 
        ? ((users.length - filteredUsers.length) / users.length * 100).toFixed(1)
        : '0',
      isFiltered: totalActiveFilters > 0,
    };
  }, [users, events, recommendations, filteredUsers, filteredEvents, filteredRecommendations, filters]);

  return {
    // Original data
    allUsers: users,
    allEvents: events,
    allRecommendations: recommendations,
    
    // Filtered data
    users: filteredUsers,
    events: filteredEvents,
    recommendations: filteredRecommendations,
    
    // Helpers
    filteredUserIds,
    filterStats,
    filters,
    settings,
  };
}
