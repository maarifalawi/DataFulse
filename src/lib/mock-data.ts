// mock-data.ts - generator data contoh buat demo
// bikin data realistis buat 2000 users, 10000+ events, 300 recommendations

import type { User, Event, Recommendation } from './types';

const CHANNELS = ['organic', 'paid_search', 'social', 'referral', 'email', 'affiliate'];
const REGIONS = ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar'];
const PLANS = ['free', 'basic', 'premium', 'enterprise'];
const SEGMENTS = ['new', 'casual', 'power', 'vip'];
const PLATFORMS = ['web', 'ios', 'android'];
const ACTIONS = ['voucher', 'reminder', 'call_cs', 'retargeting'];

// event names berdasarkan mode
const EVENT_NAMES = {
  ecommerce: ['view_item', 'add_to_cart', 'purchase', 'search', 'remove_from_cart', 'begin_checkout', 'refund'],
  social: ['view_post', 'like', 'comment', 'share', 'follow', 'create_post', 'subscribe'],
  saas: ['login', 'feature_use', 'upgrade', 'downgrade', 'invite_user', 'export_data', 'create_project'],
  custom: ['action_1', 'action_2', 'action_3', 'conversion', 'engagement']
};

// random helpers
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(startDate: Date, endDate: Date): Date {
  const start = startDate.getTime();
  const end = endDate.getTime();
  return new Date(start + Math.random() * (end - start));
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

// generate mock users
export function generateMockUsers(count: number = 2000): User[] {
  const users: User[] = [];
  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setMonth(startDate.getMonth() - 6); // 6 bulan ke belakang
  
  for (let i = 0; i < count; i++) {
    const signupDate = randomDate(startDate, endDate);
    
    // bikin distribusi channel yang realistis
    const channelWeights = [30, 25, 20, 10, 10, 5]; // organic paling banyak
    let channelIdx = 0;
    let rand = Math.random() * 100;
    for (let j = 0; j < channelWeights.length; j++) {
      rand -= channelWeights[j];
      if (rand <= 0) {
        channelIdx = j;
        break;
      }
    }
    
    users.push({
      user_id: `USR${String(i + 1).padStart(6, '0')}`,
      signup_date: formatDate(signupDate),
      channel: CHANNELS[channelIdx],
      region: randomChoice(REGIONS),
      plan: randomChoice(PLANS),
      segment: randomChoice(SEGMENTS),
      custom_1: null,
      custom_2: null
    });
  }
  
  return users;
}

// generate mock events
export function generateMockEvents(
  users: User[],
  mode: 'ecommerce' | 'social' | 'saas' | 'custom' = 'ecommerce',
  avgEventsPerUser: number = 5
): Event[] {
  const events: Event[] = [];
  const eventNames = EVENT_NAMES[mode];
  const revenueEvents = mode === 'ecommerce' ? ['purchase'] : 
                        mode === 'saas' ? ['upgrade'] : 
                        mode === 'social' ? ['subscribe'] : ['conversion'];
  
  for (const user of users) {
    const signupDate = new Date(user.signup_date);
    const now = new Date();
    
    // user baru cenderung lebih sedikit event
    const daysSinceSignup = Math.floor((now.getTime() - signupDate.getTime()) / (1000 * 60 * 60 * 24));
    const maxEvents = Math.min(Math.floor(daysSinceSignup / 2) + 1, avgEventsPerUser * 3);
    const numEvents = randomInt(0, maxEvents);
    
    // bikin retention pattern yang realistis
    // power users: banyak event, regular users: beberapa, churned: 1-2
    const isActive = Math.random() > 0.3;
    const isPower = isActive && Math.random() > 0.7;
    
    const actualEvents = isPower ? numEvents * 2 : isActive ? numEvents : Math.min(numEvents, 2);
    
    for (let i = 0; i < actualEvents; i++) {
      const eventDate = randomDate(signupDate, now);
      const eventName = randomChoice(eventNames);
      
      // revenue hanya untuk event tertentu
      let revenue = 0;
      if (revenueEvents.includes(eventName)) {
        revenue = randomFloat(50000, 2000000); // 50rb - 2jt
        // power users spend lebih banyak
        if (isPower) revenue *= 1.5;
        revenue = Math.round(revenue);
      }
      
      events.push({
        user_id: user.user_id,
        event_time: eventDate.toISOString(),
        event_name: eventName,
        revenue,
        platform: randomChoice(PLATFORMS),
        quantity: eventName === 'purchase' ? randomInt(1, 5) : null,
        metadata: null
      });
    }
  }
  
  // sort by time
  events.sort((a, b) => new Date(a.event_time).getTime() - new Date(b.event_time).getTime());
  
  return events;
}

// generate mock recommendations
export function generateMockRecommendations(
  users: User[],
  events: Event[],
  count: number = 300
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  // hitung stats per user buat bikin rekomendasi yang masuk akal
  const userStats = new Map<string, { eventCount: number; revenue: number; lastEvent: Date }>();
  
  for (const event of events) {
    const stats = userStats.get(event.user_id) || { eventCount: 0, revenue: 0, lastEvent: new Date(0) };
    stats.eventCount++;
    stats.revenue += event.revenue;
    const eventDate = new Date(event.event_time);
    if (eventDate > stats.lastEvent) {
      stats.lastEvent = eventDate;
    }
    userStats.set(event.user_id, stats);
  }
  
  // pilih users yang perlu rekomendasi (yang inactive atau revenue rendah)
  const candidates: User[] = [];
  const now = new Date();
  
  for (const user of users) {
    const stats = userStats.get(user.user_id);
    if (!stats) {
      // user tanpa event = high priority
      candidates.push(user);
      continue;
    }
    
    const daysSinceLastEvent = Math.floor((now.getTime() - stats.lastEvent.getTime()) / (1000 * 60 * 60 * 24));
    
    // user yang mulai inactive atau revenue rendah
    if (daysSinceLastEvent > 7 || stats.revenue < 200000) {
      candidates.push(user);
    }
  }
  
  // ambil random dari candidates
  const selected = candidates.sort(() => Math.random() - 0.5).slice(0, count);
  
  for (let i = 0; i < selected.length; i++) {
    const user = selected[i];
    const stats = userStats.get(user.user_id);
    const action = randomChoice(ACTIONS);
    
    // bikin expected values yang realistis berdasarkan user stats
    const baseValue = stats ? stats.revenue / Math.max(stats.eventCount, 1) : 100000;
    const uplift = randomFloat(5, 25);
    const incrementalRevenue = Math.round(baseValue * (uplift / 100) * randomFloat(0.8, 1.2));
    const cost = action === 'voucher' ? randomInt(10000, 50000) :
                 action === 'call_cs' ? randomInt(3000, 8000) :
                 action === 'reminder' ? randomInt(100, 500) :
                 randomInt(1000, 5000);
    const profit = incrementalRevenue - cost;
    
    // confidence based on data availability
    const confidence = stats ? randomFloat(0.4, 0.9) : randomFloat(0.2, 0.5);
    
    // reason text
    const reasons = [
      `User tidak aktif ${stats ? Math.floor((now.getTime() - stats.lastEvent.getTime()) / (1000 * 60 * 60 * 24)) : 30}+ hari`,
      `Potensi upsell berdasarkan riwayat pembelian`,
      `Segmen ${user.segment} responsif terhadap ${action}`,
      `Channel ${user.channel} memiliki conversion rate tinggi`,
      `User dari ${user.region} cenderung loyal setelah engagement`
    ];
    
    recommendations.push({
      user_id: user.user_id,
      action,
      priority: randomInt(1, 100),
      expected_uplift_pct: Math.round(uplift * 10) / 10,
      expected_incremental_revenue: incrementalRevenue,
      expected_profit: profit,
      cost,
      confidence: Math.round(confidence * 100) / 100,
      reason: randomChoice(reasons),
      status: 'belum_ditarget',
      notes: '',
      tags: []
    });
  }
  
  // sort by priority (descending)
  recommendations.sort((a, b) => b.priority - a.priority);
  
  return recommendations;
}

// generate semua mock data sekaligus
export function generateAllMockData(mode: 'ecommerce' | 'social' | 'saas' | 'custom' = 'ecommerce') {
  const users = generateMockUsers(2000);
  const events = generateMockEvents(users, mode, 5);
  const recommendations = generateMockRecommendations(users, events, 300);
  
  return { users, events, recommendations };
}
