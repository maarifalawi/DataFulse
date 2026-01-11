// storage.ts - layer buat nyimpen data pake IndexedDB via localforage
// jadi data aman di browser, ga perlu backend sama sekali

import localforage from 'localforage';

// konfigurasi localforage biar pake IndexedDB
localforage.config({
  name: 'DecisionDashboard',
  storeName: 'app_data',
  description: 'Storage buat Decision Dashboard - retention, revenue, targeting'
});

// bikin store terpisah biar rapi
export const usersStore = localforage.createInstance({
  name: 'DecisionDashboard',
  storeName: 'users'
});

export const eventsStore = localforage.createInstance({
  name: 'DecisionDashboard',
  storeName: 'events'
});

export const recommendationsStore = localforage.createInstance({
  name: 'DecisionDashboard',
  storeName: 'recommendations'
});

export const settingsStore = localforage.createInstance({
  name: 'DecisionDashboard',
  storeName: 'settings'
});

export const datasetsStore = localforage.createInstance({
  name: 'DecisionDashboard',
  storeName: 'datasets'
});

export const notesStore = localforage.createInstance({
  name: 'DecisionDashboard',
  storeName: 'notes'
});

// helper functions yang sering dipake

export async function clearAllData(): Promise<void> {
  // reset total semua data - pake ini waktu user mau reset aplikasi
  await Promise.all([
    usersStore.clear(),
    eventsStore.clear(),
    recommendationsStore.clear(),
    settingsStore.clear(),
    datasetsStore.clear(),
    notesStore.clear(),
  ]);
}

export async function exportAllData(): Promise<string> {
  // export semua data jadi JSON buat backup
  const data = {
    users: await usersStore.getItem('current'),
    events: await eventsStore.getItem('current'),
    recommendations: await recommendationsStore.getItem('current'),
    settings: await settingsStore.getItem('current'),
    datasets: await datasetsStore.getItem('list'),
    notes: await notesStore.getItem('all'),
    exportedAt: new Date().toISOString()
  };
  return JSON.stringify(data, null, 2);
}

export async function importData(jsonString: string): Promise<void> {
  // import data dari JSON backup
  const data = JSON.parse(jsonString);
  
  if (data.users) await usersStore.setItem('current', data.users);
  if (data.events) await eventsStore.setItem('current', data.events);
  if (data.recommendations) await recommendationsStore.setItem('current', data.recommendations);
  if (data.settings) await settingsStore.setItem('current', data.settings);
  if (data.datasets) await datasetsStore.setItem('list', data.datasets);
  if (data.notes) await notesStore.setItem('all', data.notes);
}
