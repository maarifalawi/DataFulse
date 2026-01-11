// ColumnSpecCard.tsx - Mobile-friendly column specification display
// Replaces tables for showing CSV column specifications on mobile

import { Badge } from '@/components/ui/badge';
import { useIsMobile } from '@/hooks/use-mobile';

export interface ColumnSpec {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

interface ColumnSpecListProps {
  columns: ColumnSpec[];
  className?: string;
}

export function ColumnSpecList({ columns, className }: ColumnSpecListProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    // Mobile: Card-based view
    return (
      <div className={className}>
        <div className="space-y-3 w-full max-w-full min-w-0">
          {columns.map((col) => (
            <div 
              key={col.name}
              className="bg-muted/30 rounded-lg p-3 border border-border/50 w-full max-w-full min-w-0"
            >
              <div className="flex items-start gap-2 mb-2 min-w-0">
                <code className="text-primary font-mono text-sm font-medium flex-1 min-w-0 truncate">
                  {col.name}
                </code>
                <Badge 
                  variant={col.required ? 'destructive' : 'secondary'} 
                  className="text-[10px] shrink-0 whitespace-nowrap"
                >
                  {col.required ? 'Wajib' : 'Opsional'}
                </Badge>
              </div>
              <div className="flex items-center gap-2 mb-1 min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                  Tipe:
                </span>
                <span className="text-xs font-medium truncate min-w-0">{col.type}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed break-words">
                {col.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Desktop: Table view
  return (
    <div className={className}>
      <div className="table-container-safe">
        <table className="data-table">
          <thead>
            <tr>
              <th>Kolom</th>
              <th>Tipe</th>
              <th>Wajib</th>
              <th>Deskripsi</th>
            </tr>
          </thead>
          <tbody>
            {columns.map((col) => (
              <tr key={col.name}>
                <td>
                  <code className="text-primary">{col.name}</code>
                </td>
                <td>{col.type}</td>
                <td>
                  <Badge 
                    variant={col.required ? 'destructive' : 'secondary'} 
                    className="text-xs"
                  >
                    {col.required ? 'Wajib' : 'Opsional'}
                  </Badge>
                </td>
                <td>{col.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Pre-defined column specs for Users CSV
export const userColumnSpecs: ColumnSpec[] = [
  { name: 'user_id', type: 'String', required: true, description: 'ID unik untuk setiap pengguna' },
  { name: 'signup_date', type: 'Date', required: true, description: 'Tanggal registrasi (YYYY-MM-DD)' },
  { name: 'channel', type: 'String', required: false, description: 'Sumber akuisisi (organic, paid, referral)' },
  { name: 'region', type: 'String', required: false, description: 'Wilayah geografis pengguna' },
  { name: 'plan', type: 'String', required: false, description: 'Tier subscription (free, premium, etc)' },
  { name: 'segment', type: 'String', required: false, description: 'Segmen pelanggan (high_value, at_risk)' },
];

// Pre-defined column specs for Events CSV
export const eventColumnSpecs: ColumnSpec[] = [
  { name: 'user_id', type: 'String', required: true, description: 'ID pengguna (harus match dengan users)' },
  { name: 'event_time', type: 'DateTime', required: true, description: 'Waktu event (YYYY-MM-DD HH:mm:ss)' },
  { name: 'event_name', type: 'String', required: true, description: 'Nama event (purchase, view_item, dll)' },
  { name: 'revenue', type: 'Number', required: false, description: 'Nilai transaksi dalam Rupiah' },
  { name: 'platform', type: 'String', required: false, description: 'Platform (web, ios, android)' },
  { name: 'quantity', type: 'Number', required: false, description: 'Jumlah item dalam transaksi' },
];
