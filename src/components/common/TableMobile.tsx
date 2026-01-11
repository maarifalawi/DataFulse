// TableMobile.tsx - Card-based table view for mobile screens
// Replaces horizontal scrolling tables with stacked cards

import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

export interface TableColumn<T> {
  key: string;
  header: string;
  render?: (value: any, item: T, index: number) => React.ReactNode;
  accessor?: (item: T) => any;
  /** Show this column as the card title/primary field */
  isPrimary?: boolean;
  /** Hide this column on mobile cards (still show in desktop table) */
  hideOnMobile?: boolean;
}

interface TableMobileProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  onRowClick?: (item: T, index: number) => void;
  className?: string;
  emptyMessage?: string;
  /** Force mobile view regardless of screen size */
  forceMobile?: boolean;
}

export function TableMobile<T extends Record<string, any>>({
  data,
  columns,
  onRowClick,
  className,
  emptyMessage = 'Tidak ada data',
  forceMobile = false,
}: TableMobileProps<T>) {
  const isMobile = useIsMobile();
  const showCards = forceMobile || isMobile;

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        {emptyMessage}
      </div>
    );
  }

  // Find primary column for card header
  const primaryColumn = columns.find(c => c.isPrimary) || columns[0];
  const otherColumns = columns.filter(c => c !== primaryColumn && !c.hideOnMobile);

  if (showCards) {
    return (
      <div className={cn('space-y-3', className)}>
        {data.map((item, idx) => {
          const primaryValue = primaryColumn.accessor 
            ? primaryColumn.accessor(item) 
            : item[primaryColumn.key];
          
          return (
            <div
              key={idx}
              className={cn(
                'bg-card border border-border rounded-xl p-4 space-y-3 transition-colors',
                onRowClick && 'cursor-pointer hover:bg-muted/50 active:bg-muted/70'
              )}
              onClick={() => onRowClick?.(item, idx)}
            >
              {/* Primary/Header Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {primaryColumn.header}
                  </span>
                  <div className="font-semibold text-sm mt-0.5 break-words">
                    {primaryColumn.render 
                      ? primaryColumn.render(primaryValue, item, idx)
                      : String(primaryValue ?? '-')}
                  </div>
                </div>
              </div>

              {/* Other Fields */}
              {otherColumns.length > 0 && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-border/50">
                  {otherColumns.map((col) => {
                    const value = col.accessor ? col.accessor(item) : item[col.key];
                    return (
                      <div key={col.key} className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                          {col.header}
                        </span>
                        <div className="text-xs font-medium mt-0.5 break-words">
                          {col.render ? col.render(value, item, idx) : String(value ?? '-')}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Desktop: Regular table view
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, idx) => (
            <tr
              key={idx}
              className={cn(onRowClick && 'cursor-pointer')}
              onClick={() => onRowClick?.(item, idx)}
            >
              {columns.map((col) => {
                const value = col.accessor ? col.accessor(item) : item[col.key];
                return (
                  <td key={col.key}>
                    {col.render ? col.render(value, item, idx) : String(value ?? '-')}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Utility: Create responsive table wrapper that switches between views
export function ResponsiveTable<T extends Record<string, any>>(
  props: TableMobileProps<T>
) {
  return <TableMobile {...props} />;
}
