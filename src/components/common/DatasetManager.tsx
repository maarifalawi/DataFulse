// DatasetManager.tsx - Komponen untuk versioning dan backup dataset

import { useState } from 'react';
import { 
  Database, Trash2, Download, Upload, Check, AlertTriangle, 
  Clock, Users, Activity, Calendar, RotateCcw, Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useApp } from '@/contexts/AppContext';
import { exportAllData, importData } from '@/lib/storage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { DatasetVersion } from '@/lib/types';

interface DatasetManagerProps {
  className?: string;
}

export function DatasetManager({ className }: DatasetManagerProps) {
  const { 
    datasets, 
    currentDatasetId, 
    loadDataset, 
    deleteDataset, 
    saveDataset,
    users,
    events,
    recommendations,
    refreshData
  } = useApp();
  
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleExportBackup = async () => {
    setIsExporting(true);
    try {
      const jsonData = await exportAllData();
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `decision-dashboard-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: 'Backup berhasil diunduh!' });
    } catch (error) {
      toast({ title: 'Gagal export backup', variant: 'destructive' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const text = await file.text();
      await importData(text);
      await refreshData();
      toast({ title: 'Backup berhasil diimport!' });
    } catch (error) {
      toast({ 
        title: 'Gagal import backup', 
        description: 'Pastikan file JSON valid',
        variant: 'destructive' 
      });
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  const handleSaveVersion = async () => {
    if (!newVersionName.trim()) {
      toast({ title: 'Nama versi harus diisi', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      await saveDataset(newVersionName.trim());
      setNewVersionName('');
      toast({ title: 'Versi baru berhasil disimpan!' });
    } catch (error) {
      toast({ title: 'Gagal menyimpan versi', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadDataset = async (datasetId: string) => {
    try {
      await loadDataset(datasetId);
      toast({ title: 'Dataset berhasil dimuat!' });
    } catch (error) {
      toast({ title: 'Gagal memuat dataset', variant: 'destructive' });
    }
  };

  const handleDeleteDataset = async (datasetId: string) => {
    try {
      await deleteDataset(datasetId);
      toast({ title: 'Dataset berhasil dihapus' });
    } catch (error) {
      toast({ title: 'Gagal menghapus dataset', variant: 'destructive' });
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Backup Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Backup & Restore
          </CardTitle>
          <CardDescription>
            Export atau import seluruh data aplikasi termasuk pengaturan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button 
              onClick={handleExportBackup} 
              disabled={isExporting}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? 'Mengexport...' : 'Export Backup'}
            </Button>
            <label className="flex-1">
              <Button 
                variant="outline" 
                disabled={isImporting}
                className="w-full"
                asChild
              >
                <span>
                  <Upload className="h-4 w-4 mr-2" />
                  {isImporting ? 'Mengimport...' : 'Import Backup'}
                </span>
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>
          
          {/* Current Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold">{users.length.toLocaleString('id-ID')}</div>
              <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Users className="h-3 w-3" /> Users
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{events.length.toLocaleString('id-ID')}</div>
              <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Activity className="h-3 w-3" /> Events
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{recommendations.length.toLocaleString('id-ID')}</div>
              <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Check className="h-3 w-3" /> Rekomendasi
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Version History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Versi Dataset
          </CardTitle>
          <CardDescription>
            Simpan snapshot dataset dan switch antar versi
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Save New Version */}
          <div className="flex gap-2">
            <Input
              placeholder="Nama versi baru..."
              value={newVersionName}
              onChange={(e) => setNewVersionName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveVersion()}
            />
            <Button onClick={handleSaveVersion} disabled={isSaving || !newVersionName.trim()}>
              <Plus className="h-4 w-4 mr-2" />
              Simpan
            </Button>
          </div>

          {/* Version List */}
          <ScrollArea className="max-h-80">
            <div className="space-y-2">
              {datasets.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Belum ada versi tersimpan</p>
                  <p className="text-sm">Simpan versi pertama untuk memulai</p>
                </div>
              ) : (
                datasets
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((dataset) => (
                    <DatasetCard
                      key={dataset.id}
                      dataset={dataset}
                      isActive={currentDatasetId === dataset.id}
                      onLoad={() => handleLoadDataset(dataset.id)}
                      onDelete={() => handleDeleteDataset(dataset.id)}
                    />
                  ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

interface DatasetCardProps {
  dataset: DatasetVersion;
  isActive: boolean;
  onLoad: () => void;
  onDelete: () => void;
}

function DatasetCard({ dataset, isActive, onLoad, onDelete }: DatasetCardProps) {
  return (
    <div className={cn(
      'p-4 rounded-lg border transition-colors',
      isActive ? 'border-primary bg-primary/5' : 'bg-card hover:bg-muted/50'
    )}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium truncate">{dataset.name}</h4>
            {isActive && (
              <Badge variant="default" className="shrink-0">Aktif</Badge>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(dataset.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {dataset.userCount.toLocaleString('id-ID')} users
            </span>
            <span className="flex items-center gap-1">
              <Activity className="h-3 w-3" />
              {dataset.eventCount.toLocaleString('id-ID')} events
            </span>
            {dataset.hasRecommendations && (
              <Badge variant="outline" className="text-xs">
                <Check className="h-3 w-3 mr-1" />
                Rekomendasi
              </Badge>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-1 shrink-0">
          {!isActive && (
            <Button variant="ghost" size="sm" onClick={onLoad}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Hapus Dataset?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Anda yakin ingin menghapus dataset "{dataset.name}"? 
                  Tindakan ini tidak dapat dibatalkan.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={onDelete} className="bg-destructive hover:bg-destructive/90">
                  Hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
