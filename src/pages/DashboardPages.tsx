// DashboardPages.tsx - Segmentation & Datasets (responsive with TableMobile)

import { TopBar } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/common/EmptyState';
import { TableMobile, type TableColumn } from '@/components/common/TableMobile';
import { useApp } from '@/contexts/AppContext';
import { useNavigate } from 'react-router-dom';
import { Upload, Database } from 'lucide-react';
import { calculateSegmentation } from '@/lib/metrics';
import { exportSegmentation } from '@/lib/export';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { User } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface SegmentData {
  dimension1: string;
  userCount: number;
  activeRate: number;
  churnRate: number;
  totalRevenue: number;
  arpu: number;
}

export function SegmentationPage() {
  const navigate = useNavigate();
  const { users, events, settings, filters, dataLoaded } = useApp();
  const [dimension, setDimension] = useState<keyof User>('channel');

  if (!dataLoaded) {
    return (
      <div className="min-h-screen">
        <TopBar title="Segmentasi" />
        <EmptyState icon={Upload} title="Belum ada data" description="Upload data untuk melihat analisis segmentasi." action={{ label: 'Upload Data', onClick: () => navigate('/upload') }} />
      </div>
    );
  }

  const segmentData = calculateSegmentation(users, events, settings, filters, dimension);
  const handleExport = () => exportSegmentation(segmentData, dimension);
  const formatCurrency = (v: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v);

  const columns: TableColumn<SegmentData>[] = [
    { 
      key: 'dimension1', 
      header: 'Segment', 
      isPrimary: true,
      render: (v) => <span className="font-medium text-primary">{v}</span>
    },
    { 
      key: 'userCount', 
      header: 'Users',
      render: (v) => v.toLocaleString('id-ID')
    },
    { 
      key: 'activeRate', 
      header: 'Active',
      render: (v) => (
        <Badge variant="secondary" className="text-[10px]">
          {v.toFixed(1)}%
        </Badge>
      )
    },
    { 
      key: 'churnRate', 
      header: 'Churn',
      render: (v) => (
        <Badge variant={v > 30 ? 'destructive' : 'secondary'} className="text-[10px]">
          {v.toFixed(1)}%
        </Badge>
      )
    },
    { 
      key: 'totalRevenue', 
      header: 'Revenue',
      render: (v) => formatCurrency(v)
    },
    { 
      key: 'arpu', 
      header: 'ARPU',
      hideOnMobile: true,
      render: (v) => formatCurrency(v)
    },
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden">
      <TopBar title="Segmentasi" onExport={handleExport} />
      <div className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 w-full max-w-full min-w-0">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span className="text-xs sm:text-sm font-medium">Dimensi:</span>
          <Select value={dimension} onValueChange={(v: keyof User) => setDimension(v)}>
            <SelectTrigger className="w-[120px] sm:w-[150px] h-8 text-xs sm:text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="channel">Channel</SelectItem>
              <SelectItem value="region">Region</SelectItem>
              <SelectItem value="plan">Plan</SelectItem>
              <SelectItem value="segment">Segment</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="dashboard-section min-w-0 max-w-full">
          <TableMobile<SegmentData>
            data={segmentData}
            columns={columns}
          />
        </div>
      </div>
    </div>
  );
}

export function DatasetsPage() {
  const navigate = useNavigate();
  const { datasets, currentDatasetId, loadDataset, deleteDataset } = useApp();

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden">
      <TopBar title="Dataset Manager" />
      <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0">
        {datasets.length === 0 ? (
          <EmptyState icon={Database} title="Belum ada dataset" description="Upload data untuk membuat dataset baru." action={{ label: 'Upload Data', onClick: () => navigate('/upload') }} />
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {datasets.map((ds) => (
              <div key={ds.id} className={cn('dashboard-section flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 min-w-0', currentDatasetId === ds.id && 'ring-2 ring-primary')}>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-sm sm:text-base truncate">{ds.name}</h3>
                  <p className="text-[10px] sm:text-sm text-muted-foreground truncate">
                    {ds.userCount.toLocaleString('id-ID')} users • {ds.eventCount.toLocaleString('id-ID')} events
                  </p>
                </div>
                <div className="flex gap-2 sm:gap-3 text-xs sm:text-sm flex-shrink-0">
                  {currentDatasetId !== ds.id && <button onClick={() => loadDataset(ds.id)} className="text-primary hover:underline">Muat</button>}
                  {currentDatasetId === ds.id && <span className="text-success font-medium">Aktif</span>}
                  <button onClick={() => deleteDataset(ds.id)} className="text-destructive hover:underline">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
