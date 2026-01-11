// AppContext.tsx - global state management pake React Context
// nyimpen data, settings, filters, dll yang dipake di seluruh app

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { 
  User, Event, Recommendation, AppSettings, GlobalFilters, 
  DatasetVersion, ColumnMapping, DEFAULT_SETTINGS, DEFAULT_FILTERS 
} from '@/lib/types';
import { usersStore, eventsStore, recommendationsStore, settingsStore, datasetsStore, notesStore, clearAllData } from '@/lib/storage';

interface AppContextType {
  // data
  users: User[];
  events: Event[];
  recommendations: Recommendation[];
  
  // settings & filters
  settings: AppSettings;
  filters: GlobalFilters;
  
  // dataset versions
  datasets: DatasetVersion[];
  currentDatasetId: string | null;
  
  // column mappings
  columnMappings: ColumnMapping;
  
  // loading states
  isLoading: boolean;
  dataLoaded: boolean;
  
  // actions
  setUsers: (users: User[]) => Promise<void>;
  setEvents: (events: Event[]) => Promise<void>;
  setRecommendations: (recommendations: Recommendation[]) => Promise<void>;
  updateRecommendation: (userId: string, updates: Partial<Recommendation>) => Promise<void>;
  setSettings: (settings: Partial<AppSettings>) => Promise<void>;
  setFilters: (filters: Partial<GlobalFilters>) => void;
  setColumnMappings: (mappings: ColumnMapping) => Promise<void>;
  saveDataset: (name: string) => Promise<DatasetVersion>;
  loadDataset: (datasetId: string) => Promise<void>;
  deleteDataset: (datasetId: string) => Promise<void>;
  resetAllData: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = React.forwardRef<unknown, { children: React.ReactNode }>(
  function AppProvider({ children }, _ref) {
    const [users, setUsersState] = useState<User[]>([]);
    const [events, setEventsState] = useState<Event[]>([]);
    const [recommendations, setRecommendationsState] = useState<Recommendation[]>([]);
    const [settings, setSettingsState] = useState<AppSettings>({
      productMode: 'ecommerce',
      activeEventNames: ['purchase', 'view_item', 'add_to_cart'],
      activeWindowDays: 7,
      churnWindowDays: 30,
      churnFromToday: true,
      revenueEventNames: ['purchase'],
      excludeRefundEvents: true,
      cohortBucket: 'weekly',
      retentionHorizon: 12,
      defaultCostPerAction: {
        voucher: 15000,
        reminder: 500,
        call_cs: 5000,
        retargeting: 2000,
        custom: 1000
      },
      defaultMarginPercent: 30,
      fallbackUpliftPercent: 10,
      passcodeEnabled: true,
      passcodeHash: null,
      theme: 'light',
      palette: 'mint-lavender'
    });
    const [filters, setFiltersState] = useState<GlobalFilters>({
      dateRange: { start: null, end: null },
      granularity: 'weekly',
      channels: [],
      regions: [],
      plans: [],
      segments: [],
      platforms: []
    });
    const [datasets, setDatasetsState] = useState<DatasetVersion[]>([]);
    const [currentDatasetId, setCurrentDatasetId] = useState<string | null>(null);
    const [columnMappings, setColumnMappingsState] = useState<ColumnMapping>({
      users: { user_id: 'user_id', signup_date: 'signup_date', channel: 'channel', region: 'region', plan: 'plan', segment: 'segment' },
      events: { user_id: 'user_id', event_time: 'event_time', event_name: 'event_name', revenue: 'revenue', platform: 'platform', quantity: 'quantity' },
      recommendations: { user_id: 'user_id', action: 'action', priority: 'priority', expected_uplift_pct: 'expected_uplift_pct', expected_incremental_revenue: 'expected_incremental_revenue', expected_profit: 'expected_profit', cost: 'cost', confidence: 'confidence', reason: 'reason' }
    });
    const [isLoading, setIsLoading] = useState(true);
    const [dataLoaded, setDataLoaded] = useState(false);

    // load data dari IndexedDB waktu init
    useEffect(() => {
      const loadData = async () => {
        try {
          const [
            savedUsers,
            savedEvents,
            savedRecommendations,
            savedSettings,
            savedDatasets,
            savedMappings
          ] = await Promise.all([
            usersStore.getItem<User[]>('current'),
            eventsStore.getItem<Event[]>('current'),
            recommendationsStore.getItem<Recommendation[]>('current'),
            settingsStore.getItem<AppSettings>('current'),
            datasetsStore.getItem<DatasetVersion[]>('list'),
            settingsStore.getItem<ColumnMapping>('columnMappings')
          ]);

          if (savedUsers) setUsersState(savedUsers);
          if (savedEvents) setEventsState(savedEvents);
          if (savedRecommendations) setRecommendationsState(savedRecommendations);
          if (savedSettings) setSettingsState(prev => ({ ...prev, ...savedSettings }));
          if (savedDatasets) setDatasetsState(savedDatasets);
          if (savedMappings) setColumnMappingsState(savedMappings);
          
          setDataLoaded(savedUsers !== null && savedUsers.length > 0);
        } catch (error) {
          console.error('Gagal load data:', error);
        } finally {
          setIsLoading(false);
        }
      };

      loadData();
    }, []);

    // action functions
    const setUsers = useCallback(async (newUsers: User[]) => {
      setUsersState(newUsers);
      await usersStore.setItem('current', newUsers);
      setDataLoaded(newUsers.length > 0);
    }, []);

    const setEvents = useCallback(async (newEvents: Event[]) => {
      setEventsState(newEvents);
      await eventsStore.setItem('current', newEvents);
    }, []);

    const setRecommendations = useCallback(async (newRecs: Recommendation[]) => {
      setRecommendationsState(newRecs);
      await recommendationsStore.setItem('current', newRecs);
    }, []);

    const updateRecommendation = useCallback(async (userId: string, updates: Partial<Recommendation>) => {
      setRecommendationsState(prev => {
        const updated = prev.map(rec => 
          rec.user_id === userId ? { ...rec, ...updates } : rec
        );
        recommendationsStore.setItem('current', updated);
        return updated;
      });
    }, []);

    const setSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
      setSettingsState(prev => {
        const updated = { ...prev, ...newSettings };
        settingsStore.setItem('current', updated);
        return updated;
      });
    }, []);

    const setFilters = useCallback((newFilters: Partial<GlobalFilters>) => {
      setFiltersState(prev => ({ ...prev, ...newFilters }));
    }, []);

    const setColumnMappings = useCallback(async (mappings: ColumnMapping) => {
      setColumnMappingsState(mappings);
      await settingsStore.setItem('columnMappings', mappings);
    }, []);

    const saveDataset = useCallback(async (name: string): Promise<DatasetVersion> => {
      const newDataset: DatasetVersion = {
        id: `ds_${Date.now()}`,
        name,
        createdAt: new Date().toISOString(),
        userCount: users.length,
        eventCount: events.length,
        totalRevenue: events.reduce((sum, e) => sum + e.revenue, 0),
        hasRecommendations: recommendations.length > 0
      };

      const updatedDatasets = [...datasets, newDataset];
      setDatasetsState(updatedDatasets);
      setCurrentDatasetId(newDataset.id);
      await datasetsStore.setItem('list', updatedDatasets);
      
      // simpen data ke dataset specific key
      await Promise.all([
        usersStore.setItem(`ds_${newDataset.id}_users`, users),
        eventsStore.setItem(`ds_${newDataset.id}_events`, events),
        recommendationsStore.setItem(`ds_${newDataset.id}_recs`, recommendations)
      ]);

      return newDataset;
    }, [users, events, recommendations, datasets]);

    const loadDataset = useCallback(async (datasetId: string) => {
      setIsLoading(true);
      try {
        const [loadedUsers, loadedEvents, loadedRecs] = await Promise.all([
          usersStore.getItem<User[]>(`ds_${datasetId}_users`),
          eventsStore.getItem<Event[]>(`ds_${datasetId}_events`),
          recommendationsStore.getItem<Recommendation[]>(`ds_${datasetId}_recs`)
        ]);

        if (loadedUsers) {
          setUsersState(loadedUsers);
          await usersStore.setItem('current', loadedUsers);
        }
        if (loadedEvents) {
          setEventsState(loadedEvents);
          await eventsStore.setItem('current', loadedEvents);
        }
        if (loadedRecs) {
          setRecommendationsState(loadedRecs);
          await recommendationsStore.setItem('current', loadedRecs);
        }

        setCurrentDatasetId(datasetId);
        setDataLoaded(true);
      } finally {
        setIsLoading(false);
      }
    }, []);

    const deleteDataset = useCallback(async (datasetId: string) => {
      const updatedDatasets = datasets.filter(d => d.id !== datasetId);
      setDatasetsState(updatedDatasets);
      await datasetsStore.setItem('list', updatedDatasets);
      
      // hapus data dataset
      await Promise.all([
        usersStore.removeItem(`ds_${datasetId}_users`),
        eventsStore.removeItem(`ds_${datasetId}_events`),
        recommendationsStore.removeItem(`ds_${datasetId}_recs`)
      ]);

      if (currentDatasetId === datasetId) {
        setCurrentDatasetId(null);
      }
    }, [datasets, currentDatasetId]);

    const resetAllData = useCallback(async () => {
      await clearAllData();
      setUsersState([]);
      setEventsState([]);
      setRecommendationsState([]);
      setDatasetsState([]);
      setCurrentDatasetId(null);
      setDataLoaded(false);
    }, []);

    const refreshData = useCallback(async () => {
      setIsLoading(true);
      try {
        const [savedUsers, savedEvents, savedRecs] = await Promise.all([
          usersStore.getItem<User[]>('current'),
          eventsStore.getItem<Event[]>('current'),
          recommendationsStore.getItem<Recommendation[]>('current')
        ]);

        if (savedUsers) setUsersState(savedUsers);
        if (savedEvents) setEventsState(savedEvents);
        if (savedRecs) setRecommendationsState(savedRecs);
        
        setDataLoaded(savedUsers !== null && savedUsers.length > 0);
      } finally {
        setIsLoading(false);
      }
    }, []);

    return (
      <AppContext.Provider value={{
        users,
        events,
        recommendations,
        settings,
        filters,
        datasets,
        currentDatasetId,
        columnMappings,
        isLoading,
        dataLoaded,
        setUsers,
        setEvents,
        setRecommendations,
        updateRecommendation,
        setSettings,
        setFilters,
        setColumnMappings,
        saveDataset,
        loadDataset,
        deleteDataset,
        resetAllData,
        refreshData
      }}>
        {children}
      </AppContext.Provider>
    );
  }
);

AppProvider.displayName = 'AppProvider';

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp harus dipake di dalam AppProvider');
  }
  return context;
}
