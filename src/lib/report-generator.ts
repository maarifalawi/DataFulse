// report-generator.ts - generate report HTML yang bisa didownload
// summary lengkap KPI, insights, cohort, dan segmentasi

import { saveAs } from 'file-saver';
import type { User, Event, AppSettings, GlobalFilters } from './types';
import { calculateKPIs, generateInsights, calculateCohortRetention, calculateSegmentation, calculateChannelBreakdown } from './metrics';

interface ReportData {
  users: User[];
  events: Event[];
  settings: AppSettings;
  filters: GlobalFilters;
  datasetName?: string;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('id-ID', { 
    style: 'currency', 
    currency: 'IDR', 
    minimumFractionDigits: 0 
  }).format(value);
}

function formatNumber(value: number): string {
  return value.toLocaleString('id-ID');
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function getInsightColor(type: 'positive' | 'negative' | 'neutral'): string {
  const colors = {
    positive: '#10b981',
    negative: '#ef4444',
    neutral: '#3b82f6'
  };
  return colors[type];
}

export function generateHTMLReport(data: ReportData): string {
  const { users, events, settings, filters, datasetName } = data;
  
  // hitung semua metrics
  const kpis = calculateKPIs(users, events, settings, filters);
  const insights = generateInsights(users, events, settings, filters);
  const cohortData = calculateCohortRetention(users, events, settings, filters);
  const channelSegments = calculateSegmentation(users, events, settings, filters, 'channel');
  const channelBreakdown = calculateChannelBreakdown(users, filters);
  
  const reportDate = new Date().toLocaleDateString('id-ID', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  
  const dateRangeText = filters.dateRange.start && filters.dateRange.end
    ? `${filters.dateRange.start} s/d ${filters.dateRange.end}`
    : 'Semua waktu';

  const html = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dashboard Report - ${reportDate}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #1f2937;
      background: #f9fafb;
      padding: 2rem;
    }
    
    .container {
      max-width: 1000px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
      padding: 2rem;
    }
    
    .header {
      text-align: center;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 2px solid #e5e7eb;
    }
    
    .header h1 {
      font-size: 1.75rem;
      color: #111827;
      margin-bottom: 0.5rem;
    }
    
    .header .meta {
      color: #6b7280;
      font-size: 0.875rem;
    }
    
    .section {
      margin-bottom: 2rem;
    }
    
    .section-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    
    @media (max-width: 768px) {
      .kpi-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    .kpi-card {
      background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
      border: 1px solid #d1fae5;
      border-radius: 8px;
      padding: 1rem;
      text-align: center;
    }
    
    .kpi-card.mint { background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border-color: #a7f3d0; }
    .kpi-card.lavender { background: linear-gradient(135deg, #faf5ff 0%, #f5f3ff 100%); border-color: #ddd6fe; }
    .kpi-card.peach { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-color: #fcd34d; }
    .kpi-card.sky { background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%); border-color: #7dd3fc; }
    
    .kpi-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #111827;
    }
    
    .kpi-label {
      font-size: 0.75rem;
      color: #6b7280;
      margin-top: 0.25rem;
    }
    
    .insights-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }
    
    @media (max-width: 600px) {
      .insights-grid {
        grid-template-columns: 1fr;
      }
    }
    
    .insight-card {
      padding: 0.75rem 1rem;
      border-radius: 8px;
      border-left: 4px solid;
    }
    
    .insight-card.positive { background: #f0fdf4; border-color: #10b981; }
    .insight-card.negative { background: #fef2f2; border-color: #ef4444; }
    .insight-card.neutral { background: #eff6ff; border-color: #3b82f6; }
    
    .insight-title {
      font-weight: 600;
      font-size: 0.875rem;
      margin-bottom: 0.25rem;
    }
    
    .insight-desc {
      font-size: 0.75rem;
      color: #6b7280;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;
    }
    
    th, td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    
    th {
      background: #f9fafb;
      font-weight: 600;
      color: #374151;
    }
    
    tr:hover {
      background: #f9fafb;
    }
    
    .heatmap-cell {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
      min-width: 45px;
      text-align: center;
    }
    
    .heat-high { background: #10b981; color: white; }
    .heat-med-high { background: #34d399; color: white; }
    .heat-med { background: #fbbf24; color: #78350f; }
    .heat-med-low { background: #fb923c; color: #7c2d12; }
    .heat-low { background: #fca5a5; color: #7f1d1d; }
    
    .footer {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #9ca3af;
      font-size: 0.75rem;
    }
    
    .progress-bar {
      width: 60px;
      height: 6px;
      background: #e5e7eb;
      border-radius: 3px;
      display: inline-block;
      margin-right: 0.5rem;
      vertical-align: middle;
    }
    
    .progress-fill {
      height: 100%;
      border-radius: 3px;
    }
    
    .progress-fill.green { background: #10b981; }
    .progress-fill.red { background: #ef4444; }
    
    @media print {
      body {
        background: white;
        padding: 0;
      }
      .container {
        box-shadow: none;
        padding: 1rem;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 Dashboard Report</h1>
      <div class="meta">
        ${datasetName ? `Dataset: ${datasetName} | ` : ''}
        Periode: ${dateRangeText} | 
        Dibuat: ${reportDate}
      </div>
    </div>
    
    <!-- KPI Section -->
    <div class="section">
      <h2 class="section-title">📈 Key Performance Indicators</h2>
      <div class="kpi-grid">
        <div class="kpi-card mint">
          <div class="kpi-value">${formatNumber(kpis.totalUsers)}</div>
          <div class="kpi-label">Total Users</div>
        </div>
        <div class="kpi-card lavender">
          <div class="kpi-value">${formatNumber(kpis.activeUsers)}</div>
          <div class="kpi-label">Active Users (${settings.activeWindowDays}d)</div>
        </div>
        <div class="kpi-card peach">
          <div class="kpi-value">${formatNumber(kpis.churnedUsers)}</div>
          <div class="kpi-label">Churned Users</div>
        </div>
        <div class="kpi-card sky">
          <div class="kpi-value">${formatCurrency(kpis.totalRevenue)}</div>
          <div class="kpi-label">Total Revenue</div>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-value">${formatCurrency(kpis.arpu)}</div>
          <div class="kpi-label">ARPU</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${formatNumber(kpis.newSignups)}</div>
          <div class="kpi-label">New Signups</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${kpis.avgEventsPerUser.toFixed(1)}</div>
          <div class="kpi-label">Avg Events/User</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${kpis.totalUsers > 0 ? formatPercent((kpis.activeUsers / kpis.totalUsers) * 100) : '-'}</div>
          <div class="kpi-label">Active Rate</div>
        </div>
      </div>
    </div>
    
    <!-- Insights Section -->
    ${insights.length > 0 ? `
    <div class="section">
      <h2 class="section-title">💡 Insights & Analisis</h2>
      <div class="insights-grid">
        ${insights.map(insight => `
          <div class="insight-card ${insight.type}">
            <div class="insight-title">${insight.title}</div>
            <div class="insight-desc">${insight.description}</div>
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}
    
    <!-- Segmentation Section -->
    <div class="section">
      <h2 class="section-title">📊 Segmentasi per Channel</h2>
      <table>
        <thead>
          <tr>
            <th>Channel</th>
            <th>Users</th>
            <th>Active Rate</th>
            <th>Churn Rate</th>
            <th>Revenue</th>
            <th>ARPU</th>
          </tr>
        </thead>
        <tbody>
          ${channelSegments.slice(0, 10).map(seg => `
            <tr>
              <td><strong>${seg.dimension1}</strong></td>
              <td>${formatNumber(seg.userCount)}</td>
              <td>
                <span class="progress-bar">
                  <span class="progress-fill green" style="width: ${Math.min(seg.activeRate, 100)}%"></span>
                </span>
                ${formatPercent(seg.activeRate)}
              </td>
              <td>
                <span class="progress-bar">
                  <span class="progress-fill red" style="width: ${Math.min(seg.churnRate, 100)}%"></span>
                </span>
                ${formatPercent(seg.churnRate)}
              </td>
              <td>${formatCurrency(seg.totalRevenue)}</td>
              <td>${formatCurrency(seg.arpu)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    
    <!-- Cohort Retention Section -->
    ${cohortData.length > 0 ? `
    <div class="section">
      <h2 class="section-title">📅 Cohort Retention (${settings.cohortBucket === 'weekly' ? 'Mingguan' : 'Bulanan'})</h2>
      <table>
        <thead>
          <tr>
            <th>Cohort</th>
            <th>Users</th>
            ${Array.from({ length: Math.min(8, cohortData[0]?.periods.length || 0) }, (_, i) => `<th>P${i}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${cohortData.slice(-8).map(cohort => `
            <tr>
              <td><strong>${cohort.cohortName}</strong></td>
              <td>${formatNumber(cohort.userCount)}</td>
              ${cohort.periods.slice(0, 8).map(val => {
                const heatClass = val < 0 ? '' : val >= 60 ? 'heat-high' : val >= 40 ? 'heat-med-high' : val >= 20 ? 'heat-med' : val >= 10 ? 'heat-med-low' : 'heat-low';
                return `<td><span class="heatmap-cell ${heatClass}">${val >= 0 ? formatPercent(val) : '-'}</span></td>`;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    ` : ''}
    
    <!-- Channel Distribution -->
    <div class="section">
      <h2 class="section-title">📈 Distribusi Channel (Top 8)</h2>
      <table>
        <thead>
          <tr>
            <th>Channel</th>
            <th>Users</th>
            <th>Persentase</th>
          </tr>
        </thead>
        <tbody>
          ${channelBreakdown.slice(0, 8).map(ch => {
            const pct = kpis.totalUsers > 0 ? (ch.value / kpis.totalUsers) * 100 : 0;
            return `
            <tr>
              <td><strong>${ch.name}</strong></td>
              <td>${formatNumber(ch.value)}</td>
              <td>
                <span class="progress-bar" style="width: 100px;">
                  <span class="progress-fill green" style="width: ${pct}%"></span>
                </span>
                ${formatPercent(pct)}
              </td>
            </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
    
    <div class="footer">
      Report generated by Decision Dashboard | ${new Date().toISOString()}
    </div>
  </div>
</body>
</html>
  `;
  
  return html;
}

export function downloadHTMLReport(data: ReportData): void {
  const html = generateHTMLReport(data);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename = `dashboard_report_${new Date().toISOString().split('T')[0]}.html`;
  saveAs(blob, filename);
}

// generate report dan langsung buka di tab baru (untuk preview)
export function previewHTMLReport(data: ReportData): void {
  const html = generateHTMLReport(data);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
}
