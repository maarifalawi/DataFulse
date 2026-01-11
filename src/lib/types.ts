// types.ts - definisi tipe data buat seluruh app
// canonical schema internal yang udah dinormalisasi

// ==================== DATA TYPES ====================

// Cohort retention data structure
export interface CohortData {
  cohortName: string;
  cohortDate: string;
  userCount: number;
  periods: number[]; // retention % per period
}

// Segment stats structure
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

// Insights untuk overview page
export interface Insight {
  type: 'positive' | 'negative' | 'neutral';
  title: string;
  description: string;
  metric?: string;
  change?: number;
}

export interface User {
  user_id: string;
  signup_date: string; // format YYYY-MM-DD
  channel: string | null;
  region: string | null;
  plan: string | null;
  segment: string | null;
  custom_1: string | null;
  custom_2: string | null;
}

export interface Event {
  user_id: string;
  event_time: string; // format ISO atau YYYY-MM-DD
  event_name: string;
  revenue: number;
  platform: string | null;
  quantity: number | null;
  metadata: string | null;
}

export interface Recommendation {
  user_id: string;
  action: string; // voucher/reminder/call_cs/retargeting/custom
  priority: number; // 1-100
  expected_uplift_pct: number | null;
  expected_incremental_revenue: number | null;
  expected_profit: number | null;
  cost: number | null;
  confidence: number | null; // 0..1
  reason: string | null;
  // status tracking (disimpen lokal)
  status: 'belum_ditarget' | 'sudah_ditarget' | 'ditolak';
  notes: string;
  tags: string[];
}

// ==================== SETTINGS ====================

export type ProductMode = 'ecommerce' | 'social' | 'saas' | 'custom';

export interface AppSettings {
  // mode produk
  productMode: ProductMode;
  
  // definisi aktif
  activeEventNames: string[];
  activeWindowDays: number; // default 7
  
  // definisi churn
  churnWindowDays: number; // default 30
  churnFromToday: boolean; // true = dari hari ini, false = dari akhir date range
  
  // definisi revenue
  revenueEventNames: string[];
  excludeRefundEvents: boolean;
  
  // cohort settings
  cohortBucket: 'weekly' | 'monthly';
  retentionHorizon: number; // default 12
  
  // budget simulator defaults
  defaultCostPerAction: Record<string, number>;
  defaultMarginPercent: number; // default 30
  fallbackUpliftPercent: number; // default 10
  
  // passcode gate
  passcodeEnabled: boolean;
  passcodeHash: string | null;
  
  // UI
  theme: 'light' | 'dark';
  palette: 'mint-lavender' | 'sky-peach' | 'sand-mint';
}

export const DEFAULT_SETTINGS: AppSettings = {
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
};

// ==================== DATASET VERSION ====================

export interface DatasetVersion {
  id: string;
  name: string;
  createdAt: string;
  userCount: number;
  eventCount: number;
  totalRevenue: number;
  hasRecommendations: boolean;
}

// ==================== COLUMN MAPPING ====================

export interface ColumnMapping {
  users: Record<string, string>;
  events: Record<string, string>;
  recommendations: Record<string, string>;
}

export const DEFAULT_COLUMN_MAPPING: ColumnMapping = {
  users: {
    user_id: 'user_id',
    signup_date: 'signup_date',
    channel: 'channel',
    region: 'region',
    plan: 'plan',
    segment: 'segment'
  },
  events: {
    user_id: 'user_id',
    event_time: 'event_time',
    event_name: 'event_name',
    revenue: 'revenue',
    platform: 'platform',
    quantity: 'quantity'
  },
  recommendations: {
    user_id: 'user_id',
    action: 'action',
    priority: 'priority',
    expected_uplift_pct: 'expected_uplift_pct',
    expected_incremental_revenue: 'expected_incremental_revenue',
    expected_profit: 'expected_profit',
    cost: 'cost',
    confidence: 'confidence',
    reason: 'reason'
  }
};

// ==================== FILTER STATE ====================

export interface GlobalFilters {
  dateRange: {
    start: string | null;
    end: string | null;
  };
  granularity: 'daily' | 'weekly' | 'monthly';
  channels: string[];
  regions: string[];
  plans: string[];
  segments: string[];
  platforms: string[];
}

export const DEFAULT_FILTERS: GlobalFilters = {
  dateRange: {
    start: null,
    end: null
  },
  granularity: 'weekly',
  channels: [],
  regions: [],
  plans: [],
  segments: [],
  platforms: []
};

// ==================== VALIDATION ====================

export interface ValidationError {
  row: number;
  column: string;
  value: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: string[];
  summary: {
    totalRows: number;
    validRows: number;
    invalidRows: number;
  };
}

// ==================== NOTES & TAGS ====================

export interface UserNote {
  userId: string;
  datasetId: string;
  notes: string;
  tags: string[];
  status: 'belum_ditarget' | 'sudah_ditarget' | 'ditolak';
  updatedAt: string;
}
