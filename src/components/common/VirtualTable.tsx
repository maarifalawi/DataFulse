// VirtualTable.tsx - Komponen tabel virtual untuk dataset besar

import { useRef, memo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from '@/lib/utils';

interface Column<T> {
  key: string;
  header: string;
  width?: number;
  render?: (value: any, item: T, index: number) => React.ReactNode;
  accessor?: (item: T) => any;
}

interface VirtualTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowHeight?: number;
  maxHeight?: number;
  onRowClick?: (item: T, index: number) => void;
  className?: string;
  emptyMessage?: string;
}

function VirtualTableInner<T extends Record<string, any>>({
  data,
  columns,
  rowHeight = 48,
  maxHeight = 600,
  onRowClick,
  className,
  emptyMessage = 'Tidak ada data'
}: VirtualTableProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 10,
  });

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={cn('border rounded-lg overflow-hidden', className)}>
      {/* Header */}
      <div className="flex bg-muted/50 border-b font-medium text-sm">
        {columns.map((col) => (
          <div
            key={col.key}
            className="px-4 py-3 truncate"
            style={{ width: col.width || 150, minWidth: col.width || 150 }}
          >
            {col.header}
          </div>
        ))}
      </div>

      {/* Virtual Rows */}
      <div
        ref={parentRef}
        className="overflow-auto"
        style={{ maxHeight: maxHeight - rowHeight }}
      >
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const item = data[virtualRow.index];
            return (
              <div
                key={virtualRow.index}
                className={cn(
                  'absolute top-0 left-0 w-full flex items-center border-b hover:bg-muted/30 transition-colors',
                  onRowClick && 'cursor-pointer'
                )}
                style={{
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                onClick={() => onRowClick?.(item, virtualRow.index)}
              >
                {columns.map((col) => {
                  const value = col.accessor ? col.accessor(item) : item[col.key];
                  return (
                    <div
                      key={col.key}
                      className="px-4 truncate text-sm"
                      style={{ width: col.width || 150, minWidth: col.width || 150 }}
                    >
                      {col.render ? col.render(value, item, virtualRow.index) : String(value ?? '')}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer info */}
      <div className="px-4 py-2 bg-muted/30 text-xs text-muted-foreground border-t">
        Menampilkan {data.length.toLocaleString('id-ID')} baris
      </div>
    </div>
  );
}

export const VirtualTable = memo(VirtualTableInner) as typeof VirtualTableInner;
