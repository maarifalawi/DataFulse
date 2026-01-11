// export.ts - utility buat export data ke CSV
// dipake di semua halaman dashboard

import { saveAs } from 'file-saver';
import type { User, Event, Recommendation } from './types';
import type { CohortData, SegmentStats } from './metrics';

// helper buat escape CSV values
function escapeCSV(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// convert array of objects ke CSV string
function toCSV(data: Record<string, unknown>[], columns: { key: string; label: string }[]): string {
  const header = columns.map(c => escapeCSV(c.label)).join(',');
  const rows = data.map(row => 
    columns.map(c => escapeCSV(row[c.key])).join(',')
  );
  return [header, ...rows].join('\n');
}

// download CSV file
function downloadCSV(content: string, filename: string): void {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8' }); // BOM buat Excel
  saveAs(blob, filename);
}

// ==================== EXPORT FUNCTIONS ====================

export function exportOverviewKPIs(kpis: Record<string, unknown>): void {
  const data = [
    { metrik: 'Total Users', nilai: kpis.totalUsers },
    { metrik: 'Active Users', nilai: kpis.activeUsers },
    { metrik: 'Churned Users', nilai: kpis.churnedUsers },
    { metrik: 'Total Revenue', nilai: kpis.totalRevenue },
    { metrik: 'ARPU', nilai: kpis.arpu },
    { metrik: 'New Signups', nilai: kpis.newSignups },
    { metrik: 'Avg Events/User', nilai: kpis.avgEventsPerUser },
  ];
  
  const csv = toCSV(data, [
    { key: 'metrik', label: 'Metrik' },
    { key: 'nilai', label: 'Nilai' }
  ]);
  
  downloadCSV(csv, `overview_kpi_${new Date().toISOString().split('T')[0]}.csv`);
}

export function exportCohortMatrix(cohorts: CohortData[]): void {
  // flatten cohort data jadi baris
  const data: Record<string, unknown>[] = [];
  
  for (const cohort of cohorts) {
    const row: Record<string, unknown> = {
      cohort: cohort.cohortName,
      tanggal: cohort.cohortDate,
      users: cohort.userCount
    };
    
    cohort.periods.forEach((val, idx) => {
      row[`P${idx}`] = val >= 0 ? `${val.toFixed(1)}%` : '';
    });
    
    data.push(row);
  }
  
  // bikin columns dinamis
  const maxPeriods = Math.max(...cohorts.map(c => c.periods.length));
  const columns = [
    { key: 'cohort', label: 'Cohort' },
    { key: 'tanggal', label: 'Tanggal' },
    { key: 'users', label: 'Users' },
    ...Array.from({ length: maxPeriods }, (_, i) => ({ key: `P${i}`, label: `Period ${i}` }))
  ];
  
  const csv = toCSV(data, columns);
  downloadCSV(csv, `cohort_retention_${new Date().toISOString().split('T')[0]}.csv`);
}

export function exportSegmentation(segments: SegmentStats[], dimensionLabel: string): void {
  const data = segments.map(seg => ({
    dimensi: seg.dimension1,
    dimensi2: seg.dimension2 || '',
    users: seg.userCount,
    active_rate: `${seg.activeRate.toFixed(1)}%`,
    churn_rate: `${seg.churnRate.toFixed(1)}%`,
    total_revenue: seg.totalRevenue,
    arpu: seg.arpu,
    avg_events: seg.avgEvents.toFixed(1)
  }));
  
  const columns = [
    { key: 'dimensi', label: dimensionLabel },
    ...(segments[0]?.dimension2 ? [{ key: 'dimensi2', label: 'Dimensi 2' }] : []),
    { key: 'users', label: 'Users' },
    { key: 'active_rate', label: 'Active Rate' },
    { key: 'churn_rate', label: 'Churn Rate' },
    { key: 'total_revenue', label: 'Total Revenue' },
    { key: 'arpu', label: 'ARPU' },
    { key: 'avg_events', label: 'Avg Events' }
  ];
  
  const csv = toCSV(data, columns);
  downloadCSV(csv, `segmentasi_${dimensionLabel.toLowerCase()}_${new Date().toISOString().split('T')[0]}.csv`);
}

export function exportRecommendations(recs: Recommendation[]): void {
  const data = recs.map(rec => ({
    user_id: rec.user_id,
    action: rec.action,
    priority: rec.priority,
    expected_uplift: rec.expected_uplift_pct ? `${rec.expected_uplift_pct}%` : '',
    expected_revenue: rec.expected_incremental_revenue || '',
    expected_profit: rec.expected_profit || '',
    cost: rec.cost || '',
    confidence: rec.confidence ? `${(rec.confidence * 100).toFixed(0)}%` : '',
    reason: rec.reason || '',
    status: rec.status === 'belum_ditarget' ? 'Belum Ditarget' : 
            rec.status === 'sudah_ditarget' ? 'Sudah Ditarget' : 'Ditolak',
    notes: rec.notes || '',
    tags: rec.tags?.join(', ') || ''
  }));
  
  const columns = [
    { key: 'user_id', label: 'User ID' },
    { key: 'action', label: 'Action' },
    { key: 'priority', label: 'Priority' },
    { key: 'expected_uplift', label: 'Expected Uplift' },
    { key: 'expected_revenue', label: 'Expected Revenue' },
    { key: 'expected_profit', label: 'Expected Profit' },
    { key: 'cost', label: 'Cost' },
    { key: 'confidence', label: 'Confidence' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status' },
    { key: 'notes', label: 'Notes' },
    { key: 'tags', label: 'Tags' }
  ];
  
  const csv = toCSV(data, columns);
  downloadCSV(csv, `rekomendasi_${new Date().toISOString().split('T')[0]}.csv`);
}

export function exportSelectedTargets(recs: Recommendation[], simulationSummary: Record<string, unknown>): void {
  // tambah header summary
  const summaryLines = [
    `# Budget Simulator Results`,
    `# Total Budget: ${simulationSummary.totalBudget}`,
    `# Users Targeted: ${simulationSummary.usersTargeted}`,
    `# Total Cost: ${simulationSummary.totalCost}`,
    `# Expected Revenue: ${simulationSummary.expectedRevenue}`,
    `# Expected Profit: ${simulationSummary.expectedProfit}`,
    ``
  ];
  
  const data = recs.map(rec => ({
    user_id: rec.user_id,
    action: rec.action,
    priority: rec.priority,
    expected_profit: rec.expected_profit || '',
    cost: rec.cost || '',
    confidence: rec.confidence ? `${(rec.confidence * 100).toFixed(0)}%` : '',
    reason: rec.reason || ''
  }));
  
  const columns = [
    { key: 'user_id', label: 'User ID' },
    { key: 'action', label: 'Action' },
    { key: 'priority', label: 'Priority' },
    { key: 'expected_profit', label: 'Expected Profit' },
    { key: 'cost', label: 'Cost' },
    { key: 'confidence', label: 'Confidence' },
    { key: 'reason', label: 'Reason' }
  ];
  
  const csv = summaryLines.join('\n') + toCSV(data, columns);
  downloadCSV(csv, `selected_targets_${new Date().toISOString().split('T')[0]}.csv`);
}

export function exportUserEvents(userId: string, events: Event[]): void {
  const data = events.map(e => ({
    event_time: e.event_time,
    event_name: e.event_name,
    revenue: e.revenue,
    platform: e.platform || '',
    quantity: e.quantity || '',
    metadata: e.metadata || ''
  }));
  
  const columns = [
    { key: 'event_time', label: 'Event Time' },
    { key: 'event_name', label: 'Event Name' },
    { key: 'revenue', label: 'Revenue' },
    { key: 'platform', label: 'Platform' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'metadata', label: 'Metadata' }
  ];
  
  const csv = toCSV(data, columns);
  downloadCSV(csv, `user_${userId}_events_${new Date().toISOString().split('T')[0]}.csv`);
}

// export time series data
export function exportTimeSeries(data: { date: string; value: number }[], metricName: string): void {
  const csv = toCSV(
    data.map(d => ({ tanggal: d.date, nilai: d.value })),
    [{ key: 'tanggal', label: 'Tanggal' }, { key: 'nilai', label: metricName }]
  );
  downloadCSV(csv, `${metricName.toLowerCase().replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
}
