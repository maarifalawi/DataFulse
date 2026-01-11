// ErrorPreview.tsx - Komponen preview error dengan downloadable report

import { useState } from 'react';
import { AlertCircle, Download, ChevronDown, ChevronUp, FileText, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ValidationResult, ValidationError } from '@/lib/types';

interface ErrorPreviewProps {
  title: string;
  validation: ValidationResult;
  rawData?: Record<string, unknown>[];
  className?: string;
}

export function ErrorPreview({ title, validation, rawData, className }: ErrorPreviewProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const maxPreviewErrors = 5;
  
  const hasErrors = validation.errors.length > 0;
  const hasWarnings = validation.warnings.length > 0;

  const handleDownloadReport = () => {
    const report = generateDetailedErrorReport(title, validation, rawData);
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `error-report-${title.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyErrors = async () => {
    const report = generateDetailedErrorReport(title, validation, rawData);
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!hasErrors && !hasWarnings) {
    return (
      <div className={cn('p-4 rounded-lg border border-success bg-success/5', className)}>
        <div className="flex items-center gap-2 text-success">
          <Check className="h-5 w-5" />
          <span className="font-medium">{title}: Semua data valid!</span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {validation.summary.validRows.toLocaleString('id-ID')} baris berhasil divalidasi
        </p>
      </div>
    );
  }

  return (
    <div className={cn('rounded-lg border', hasErrors ? 'border-destructive' : 'border-warning', className)}>
      {/* Header */}
      <div 
        className={cn(
          'p-4 flex items-center justify-between cursor-pointer',
          hasErrors ? 'bg-destructive/5' : 'bg-warning/5'
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <AlertCircle className={cn('h-5 w-5', hasErrors ? 'text-destructive' : 'text-warning')} />
          <div>
            <p className="font-medium">{title}</p>
            <div className="flex gap-2 mt-1">
              {hasErrors && (
                <Badge variant="destructive" className="text-xs">
                  {validation.errors.length} Error
                </Badge>
              )}
              {hasWarnings && (
                <Badge variant="outline" className="text-xs border-warning text-warning">
                  {validation.warnings.length} Warning
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                {validation.summary.validRows}/{validation.summary.totalRows} valid
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleCopyErrors();
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleDownloadReport();
            }}
          >
            <Download className="h-4 w-4" />
          </Button>
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t">
          {/* Error Preview */}
          {hasErrors && (
            <div className="p-4 border-b">
              <h4 className="text-sm font-medium text-destructive mb-3">
                Error ({validation.errors.length})
              </h4>
              <ScrollArea className="max-h-64">
                <div className="space-y-2">
                  {validation.errors.slice(0, maxPreviewErrors).map((error, idx) => (
                    <ErrorRow key={idx} error={error} rawData={rawData} />
                  ))}
                  {validation.errors.length > maxPreviewErrors && (
                    <p className="text-sm text-muted-foreground py-2">
                      ... dan {validation.errors.length - maxPreviewErrors} error lainnya. 
                      Download report untuk melihat semua.
                    </p>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Warnings Preview */}
          {hasWarnings && (
            <div className="p-4">
              <h4 className="text-sm font-medium text-warning mb-3">
                Warning ({validation.warnings.length})
              </h4>
              <ScrollArea className="max-h-32">
                <div className="space-y-1">
                  {validation.warnings.slice(0, 5).map((warning, idx) => (
                    <p key={idx} className="text-sm text-muted-foreground">
                      • {warning}
                    </p>
                  ))}
                  {validation.warnings.length > 5 && (
                    <p className="text-sm text-muted-foreground">
                      ... dan {validation.warnings.length - 5} warning lainnya
                    </p>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Download Button */}
          <div className="p-4 bg-muted/30 border-t">
            <Button onClick={handleDownloadReport} variant="outline" className="w-full">
              <FileText className="h-4 w-4 mr-2" />
              Download Laporan Error Lengkap
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorRow({ error, rawData }: { error: ValidationError; rawData?: Record<string, unknown>[] }) {
  const rowData = rawData?.[error.row - 2]; // -2 karena header + 0-indexed
  
  return (
    <div className="p-3 bg-destructive/5 rounded-lg text-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
            Baris {error.row}
          </span>
          <span className="mx-2 text-muted-foreground">→</span>
          <span className="font-mono text-xs text-destructive">
            {error.column}
          </span>
        </div>
      </div>
      <p className="mt-1 text-destructive">{error.message}</p>
      {error.value && (
        <p className="mt-1 text-muted-foreground">
          Nilai: <code className="bg-muted px-1 py-0.5 rounded text-xs">{error.value}</code>
        </p>
      )}
      {rowData && (
        <details className="mt-2">
          <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
            Lihat data baris lengkap
          </summary>
          <pre className="mt-1 text-xs bg-muted p-2 rounded overflow-x-auto">
            {JSON.stringify(rowData, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}

function generateDetailedErrorReport(
  title: string,
  validation: ValidationResult,
  rawData?: Record<string, unknown>[]
): string {
  const lines: string[] = [
    '═══════════════════════════════════════════════════════════',
    `   LAPORAN ERROR VALIDASI: ${title.toUpperCase()}`,
    '═══════════════════════════════════════════════════════════',
    '',
    `Tanggal: ${new Date().toLocaleString('id-ID')}`,
    '',
    '┌─────────────────────────────────────────────────────────┐',
    '│                      RINGKASAN                         │',
    '├─────────────────────────────────────────────────────────┤',
    `│ Total Baris      : ${validation.summary.totalRows.toString().padStart(10)}                      │`,
    `│ Baris Valid      : ${validation.summary.validRows.toString().padStart(10)}                      │`,
    `│ Baris Invalid    : ${validation.summary.invalidRows.toString().padStart(10)}                      │`,
    `│ Jumlah Error     : ${validation.errors.length.toString().padStart(10)}                      │`,
    `│ Jumlah Warning   : ${validation.warnings.length.toString().padStart(10)}                      │`,
    '└─────────────────────────────────────────────────────────┘',
    '',
  ];

  if (validation.errors.length > 0) {
    lines.push('═══════════════════════════════════════════════════════════');
    lines.push('                          ERRORS');
    lines.push('═══════════════════════════════════════════════════════════');
    lines.push('');

    validation.errors.forEach((error, idx) => {
      lines.push(`[Error ${idx + 1}]`);
      lines.push(`  Baris   : ${error.row}`);
      lines.push(`  Kolom   : ${error.column}`);
      lines.push(`  Pesan   : ${error.message}`);
      if (error.value) {
        lines.push(`  Nilai   : "${error.value}"`);
      }
      
      // Add raw data if available
      const rowData = rawData?.[error.row - 2];
      if (rowData) {
        lines.push('  Data Baris:');
        Object.entries(rowData).forEach(([key, value]) => {
          lines.push(`    ${key}: ${JSON.stringify(value)}`);
        });
      }
      lines.push('');
    });
  }

  if (validation.warnings.length > 0) {
    lines.push('═══════════════════════════════════════════════════════════');
    lines.push('                         WARNINGS');
    lines.push('═══════════════════════════════════════════════════════════');
    lines.push('');

    validation.warnings.forEach((warning, idx) => {
      lines.push(`[Warning ${idx + 1}] ${warning}`);
    });
    lines.push('');
  }

  lines.push('═══════════════════════════════════════════════════════════');
  lines.push('                    CARA MEMPERBAIKI');
  lines.push('═══════════════════════════════════════════════════════════');
  lines.push('');
  lines.push('1. Format Tanggal:');
  lines.push('   - Gunakan format YYYY-MM-DD (contoh: 2024-01-15)');
  lines.push('   - Atau format DD/MM/YYYY (contoh: 15/01/2024)');
  lines.push('');
  lines.push('2. Kolom Wajib:');
  lines.push('   - Pastikan user_id, signup_date tidak kosong untuk Users');
  lines.push('   - Pastikan user_id, event_time, event_name tidak kosong untuk Events');
  lines.push('');
  lines.push('3. Referensi User:');
  lines.push('   - Pastikan semua user_id di Events/Recommendations ada di data Users');
  lines.push('');
  lines.push('4. Nilai Numerik:');
  lines.push('   - Pastikan kolom revenue, priority, dll berupa angka');
  lines.push('   - Hindari karakter selain angka, titik, dan minus');
  lines.push('');
  lines.push('═══════════════════════════════════════════════════════════');

  return lines.join('\n');
}
