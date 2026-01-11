// csv-parser.ts - parsing CSV dengan Papa Parse
// deteksi delimiter otomatis, validasi, normalisasi ke canonical schema

import Papa from 'papaparse';
import type { User, Event, Recommendation, ValidationResult, ValidationError } from './types';

// parse CSV file jadi array of objects
export function parseCSV(file: File): Promise<{ data: Record<string, unknown>[]; headers: string[] }> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false, // biar semua jadi string dulu, kita convert manual
      complete: (results) => {
        const headers = results.meta.fields || [];
        resolve({
          data: results.data as Record<string, unknown>[],
          headers
        });
      },
      error: (error) => {
        reject(new Error(`Gagal parsing CSV: ${error.message}`));
      }
    });
  });
}

// validasi dan normalisasi users
export function normalizeUsers(
  data: Record<string, unknown>[],
  mapping: Record<string, string>
): { users: User[]; validation: ValidationResult } {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];
  const users: User[] = [];
  const seenIds = new Set<string>();
  
  data.forEach((row, index) => {
    const userId = String(row[mapping.user_id] || '').trim();
    const signupDate = String(row[mapping.signup_date] || '').trim();
    
    // validasi user_id
    if (!userId) {
      errors.push({
        row: index + 2, // +2 karena header + 0-indexed
        column: mapping.user_id,
        value: '',
        message: 'user_id tidak boleh kosong'
      });
      return;
    }
    
    // cek duplikat
    if (seenIds.has(userId)) {
      warnings.push(`Baris ${index + 2}: user_id "${userId}" duplikat, diambil yang pertama`);
      return;
    }
    seenIds.add(userId);
    
    // validasi signup_date
    const parsedDate = parseDate(signupDate);
    if (!parsedDate) {
      errors.push({
        row: index + 2,
        column: mapping.signup_date,
        value: signupDate,
        message: 'Format tanggal tidak valid (gunakan YYYY-MM-DD)'
      });
      return;
    }
    
    users.push({
      user_id: userId,
      signup_date: parsedDate,
      channel: getStringOrNull(row[mapping.channel]),
      region: getStringOrNull(row[mapping.region]),
      plan: getStringOrNull(row[mapping.plan]),
      segment: getStringOrNull(row[mapping.segment]),
      custom_1: getStringOrNull(row[mapping.custom_1]),
      custom_2: getStringOrNull(row[mapping.custom_2])
    });
  });
  
  return {
    users,
    validation: {
      valid: errors.length === 0,
      errors,
      warnings,
      summary: {
        totalRows: data.length,
        validRows: users.length,
        invalidRows: data.length - users.length
      }
    }
  };
}

// validasi dan normalisasi events
export function normalizeEvents(
  data: Record<string, unknown>[],
  mapping: Record<string, string>,
  validUserIds: Set<string>
): { events: Event[]; validation: ValidationResult } {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];
  const events: Event[] = [];
  let orphanCount = 0;
  
  data.forEach((row, index) => {
    const userId = String(row[mapping.user_id] || '').trim();
    const eventTime = String(row[mapping.event_time] || '').trim();
    const eventName = String(row[mapping.event_name] || '').trim();
    
    // validasi user_id
    if (!userId) {
      errors.push({
        row: index + 2,
        column: mapping.user_id,
        value: '',
        message: 'user_id tidak boleh kosong'
      });
      return;
    }
    
    // cek apakah user ada
    if (!validUserIds.has(userId)) {
      orphanCount++;
      if (orphanCount <= 10) {
        warnings.push(`Baris ${index + 2}: user_id "${userId}" tidak ditemukan di data users`);
      }
      return;
    }
    
    // validasi event_time
    const parsedTime = parseDateTime(eventTime);
    if (!parsedTime) {
      errors.push({
        row: index + 2,
        column: mapping.event_time,
        value: eventTime,
        message: 'Format waktu tidak valid (gunakan ISO atau YYYY-MM-DD)'
      });
      return;
    }
    
    // validasi event_name
    if (!eventName) {
      errors.push({
        row: index + 2,
        column: mapping.event_name,
        value: '',
        message: 'event_name tidak boleh kosong'
      });
      return;
    }
    
    // parse revenue (default 0)
    const revenueRaw = row[mapping.revenue];
    let revenue = 0;
    if (revenueRaw !== undefined && revenueRaw !== null && revenueRaw !== '') {
      const parsed = parseFloat(String(revenueRaw).replace(/[^0-9.-]/g, ''));
      if (!isNaN(parsed)) {
        revenue = parsed;
      }
    }
    
    events.push({
      user_id: userId,
      event_time: parsedTime,
      event_name: eventName,
      revenue,
      platform: getStringOrNull(row[mapping.platform]),
      quantity: getNumberOrNull(row[mapping.quantity]),
      metadata: getStringOrNull(row[mapping.metadata])
    });
  });
  
  if (orphanCount > 10) {
    warnings.push(`... dan ${orphanCount - 10} event lainnya dengan user_id tidak ditemukan`);
  }
  
  return {
    events,
    validation: {
      valid: errors.length === 0,
      errors,
      warnings,
      summary: {
        totalRows: data.length,
        validRows: events.length,
        invalidRows: data.length - events.length
      }
    }
  };
}

// validasi dan normalisasi recommendations
export function normalizeRecommendations(
  data: Record<string, unknown>[],
  mapping: Record<string, string>,
  validUserIds: Set<string>
): { recommendations: Recommendation[]; validation: ValidationResult } {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];
  const recommendations: Recommendation[] = [];
  let orphanCount = 0;
  
  data.forEach((row, index) => {
    const userId = String(row[mapping.user_id] || '').trim();
    const action = String(row[mapping.action] || '').trim();
    const priorityRaw = row[mapping.priority];
    
    // validasi user_id
    if (!userId) {
      errors.push({
        row: index + 2,
        column: mapping.user_id,
        value: '',
        message: 'user_id tidak boleh kosong'
      });
      return;
    }
    
    // cek apakah user ada
    if (!validUserIds.has(userId)) {
      orphanCount++;
      if (orphanCount <= 10) {
        warnings.push(`Baris ${index + 2}: user_id "${userId}" tidak ditemukan di data users`);
      }
      return;
    }
    
    // validasi action
    if (!action) {
      errors.push({
        row: index + 2,
        column: mapping.action,
        value: '',
        message: 'action tidak boleh kosong'
      });
      return;
    }
    
    // validasi priority
    const priority = parseFloat(String(priorityRaw));
    if (isNaN(priority)) {
      errors.push({
        row: index + 2,
        column: mapping.priority,
        value: String(priorityRaw),
        message: 'priority harus berupa angka'
      });
      return;
    }
    
    // validasi confidence (0..1)
    const confidenceRaw = row[mapping.confidence];
    let confidence: number | null = null;
    if (confidenceRaw !== undefined && confidenceRaw !== null && confidenceRaw !== '') {
      confidence = parseFloat(String(confidenceRaw));
      if (confidence < 0 || confidence > 1) {
        warnings.push(`Baris ${index + 2}: confidence ${confidence} di luar range 0-1`);
      }
    }
    
    recommendations.push({
      user_id: userId,
      action,
      priority,
      expected_uplift_pct: getNumberOrNull(row[mapping.expected_uplift_pct]),
      expected_incremental_revenue: getNumberOrNull(row[mapping.expected_incremental_revenue]),
      expected_profit: getNumberOrNull(row[mapping.expected_profit]),
      cost: getNumberOrNull(row[mapping.cost]),
      confidence,
      reason: getStringOrNull(row[mapping.reason]),
      status: 'belum_ditarget',
      notes: '',
      tags: []
    });
  });
  
  if (orphanCount > 10) {
    warnings.push(`... dan ${orphanCount - 10} rekomendasi lainnya dengan user_id tidak ditemukan`);
  }
  
  return {
    recommendations,
    validation: {
      valid: errors.length === 0,
      errors,
      warnings,
      summary: {
        totalRows: data.length,
        validRows: recommendations.length,
        invalidRows: data.length - recommendations.length
      }
    }
  };
}

// helper functions

function parseDate(value: string): string | null {
  // coba parse berbagai format
  const formats = [
    /^(\d{4})-(\d{2})-(\d{2})$/, // YYYY-MM-DD
    /^(\d{4})\/(\d{2})\/(\d{2})$/, // YYYY/MM/DD
    /^(\d{2})-(\d{2})-(\d{4})$/, // DD-MM-YYYY
    /^(\d{2})\/(\d{2})\/(\d{4})$/, // DD/MM/YYYY
  ];
  
  for (const format of formats) {
    const match = value.match(format);
    if (match) {
      // normalize ke YYYY-MM-DD
      if (format === formats[0] || format === formats[1]) {
        const [, year, month, day] = match;
        return `${year}-${month}-${day}`;
      } else {
        const [, day, month, year] = match;
        return `${year}-${month}-${day}`;
      }
    }
  }
  
  // coba Date.parse
  const parsed = new Date(value);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }
  
  return null;
}

function parseDateTime(value: string): string | null {
  // coba parse ISO format dulu
  const parsed = new Date(value);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  
  // fallback ke parseDate
  const date = parseDate(value);
  if (date) {
    return `${date}T00:00:00.000Z`;
  }
  
  return null;
}

function getStringOrNull(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null;
  return String(value).trim();
}

function getNumberOrNull(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  const parsed = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
  return isNaN(parsed) ? null : parsed;
}

// generate error report
export function generateErrorReport(validation: ValidationResult): string {
  const lines = [
    '=== LAPORAN ERROR VALIDASI CSV ===',
    '',
    `Total baris: ${validation.summary.totalRows}`,
    `Baris valid: ${validation.summary.validRows}`,
    `Baris tidak valid: ${validation.summary.invalidRows}`,
    '',
    '=== ERRORS ===',
  ];
  
  validation.errors.forEach((error) => {
    lines.push(`Baris ${error.row} - Kolom "${error.column}": ${error.message}`);
    if (error.value) {
      lines.push(`  Nilai: "${error.value}"`);
    }
  });
  
  if (validation.warnings.length > 0) {
    lines.push('', '=== WARNINGS ===');
    validation.warnings.forEach((warning) => {
      lines.push(warning);
    });
  }
  
  lines.push('', '=== CARA MEMPERBAIKI ===');
  lines.push('1. Pastikan format tanggal menggunakan YYYY-MM-DD');
  lines.push('2. Pastikan semua kolom wajib terisi');
  lines.push('3. Pastikan user_id di events/recommendations ada di data users');
  lines.push('4. Pastikan nilai numerik tidak mengandung karakter aneh');
  
  return lines.join('\n');
}
