// useVirtualList.ts - Virtual scrolling hook untuk dataset besar
// Menggunakan @tanstack/react-virtual

import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef, useMemo } from 'react';

interface UseVirtualListOptions<T> {
  items: T[];
  estimateSize?: number;
  overscan?: number;
}

export function useVirtualList<T>({ items, estimateSize = 50, overscan = 5 }: UseVirtualListOptions<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  });

  const virtualItems = virtualizer.getVirtualItems();

  const totalSize = virtualizer.getTotalSize();

  return {
    parentRef,
    virtualizer,
    virtualItems,
    totalSize,
    items,
  };
}

// Hook untuk memoized filtering dan sorting
export function useMemoizedData<T>(
  data: T[],
  filterFn?: (item: T) => boolean,
  sortFn?: (a: T, b: T) => number,
  deps: React.DependencyList = []
) {
  return useMemo(() => {
    let result = [...data];
    
    if (filterFn) {
      result = result.filter(filterFn);
    }
    
    if (sortFn) {
      result.sort(sortFn);
    }
    
    return result;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, ...deps]);
}

// Hook untuk chunked processing (menghindari freeze UI)
export function useChunkedProcess<T, R>(
  data: T[],
  processFn: (chunk: T[]) => R[],
  chunkSize: number = 1000
) {
  return useMemo(() => {
    if (data.length <= chunkSize) {
      return processFn(data);
    }

    const results: R[] = [];
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      results.push(...processFn(chunk));
    }
    return results;
  }, [data, processFn, chunkSize]);
}
