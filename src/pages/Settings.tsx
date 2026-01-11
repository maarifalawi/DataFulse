// Settings.tsx - halaman pengaturan aplikasi (responsive)

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { clearPasscode, changePasscode, setPasscodeGateEnabled, isPasscodeGateEnabled } from '@/lib/passcode';
import { clearAllData } from '@/lib/storage';
import { toast } from '@/hooks/use-toast';
import { AlertTriangle, Shield, Database, Palette, Settings2, HardDrive } from 'lucide-react';
import { DatasetManager } from '@/components/common/DatasetManager';
import { staggerContainer, staggerItem } from '@/components/common/PageTransition';

export default function SettingsPage() {
  const { settings, setSettings, resetAllData, users, events } = useApp();
  const [gateEnabled, setGateEnabled] = useState(isPasscodeGateEnabled());
  const [resetConfirm, setResetConfirm] = useState('');
  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleToggleGate = (enabled: boolean) => {
    setGateEnabled(enabled);
    setPasscodeGateEnabled(enabled);
    toast({ title: enabled ? 'Passcode Gate diaktifkan' : 'Passcode Gate dinonaktifkan' });
  };

  const handleResetAll = async () => {
    if (resetConfirm !== 'RESET') return;
    try {
      clearPasscode();
      await resetAllData();
      toast({ title: 'Aplikasi berhasil direset' });
      window.location.reload();
    } catch {
      toast({ title: 'Gagal mereset aplikasi', variant: 'destructive' });
    }
  };

  const eventNames = [...new Set(events.map(e => e.event_name))].sort();

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden">
      <TopBar title="Pengaturan" />
      
      <motion.div 
        className="p-3 sm:p-4 md:p-6 max-w-3xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 w-full min-w-0"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {/* Mode Produk */}
        <motion.section variants={staggerItem} className="dashboard-section">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <Settings2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <h2 className="text-base sm:text-lg font-semibold">Mode Produk</h2>
          </div>
          <Select value={settings.productMode} onValueChange={(v: any) => setSettings({ productMode: v })}>
            <SelectTrigger className="w-full sm:max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ecommerce">E-commerce</SelectItem>
              <SelectItem value="social">Social / Creator</SelectItem>
              <SelectItem value="saas">Subscription / SaaS</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
        </motion.section>

        {/* Definisi Metrik */}
        <motion.section variants={staggerItem} className="dashboard-section">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <Database className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <h2 className="text-base sm:text-lg font-semibold">Definisi Metrik</h2>
          </div>
          
          <div className="space-y-3 sm:space-y-4">
            <div>
              <label className="text-xs sm:text-sm font-medium">Active Window (hari)</label>
              <Input 
                type="number" 
                value={settings.activeWindowDays} 
                onChange={(e) => setSettings({ activeWindowDays: parseInt(e.target.value) || 7 })}
                className="max-w-[100px] sm:max-w-[120px] mt-1"
              />
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">User dianggap aktif jika ada event dalam X hari terakhir</p>
            </div>

            <div>
              <label className="text-xs sm:text-sm font-medium">Churn Window (hari)</label>
              <Input 
                type="number" 
                value={settings.churnWindowDays} 
                onChange={(e) => setSettings({ churnWindowDays: parseInt(e.target.value) || 30 })}
                className="max-w-[100px] sm:max-w-[120px] mt-1"
              />
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">User dianggap churn jika tidak ada event dalam X hari</p>
            </div>

            <div>
              <label className="text-xs sm:text-sm font-medium">Cohort Bucket</label>
              <Select value={settings.cohortBucket} onValueChange={(v: any) => setSettings({ cohortBucket: v })}>
                <SelectTrigger className="max-w-[180px] sm:max-w-[200px] mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Mingguan</SelectItem>
                  <SelectItem value="monthly">Bulanan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs sm:text-sm font-medium">Default Margin (%)</label>
              <Input 
                type="number" 
                value={settings.defaultMarginPercent} 
                onChange={(e) => setSettings({ defaultMarginPercent: parseInt(e.target.value) || 30 })}
                className="max-w-[100px] sm:max-w-[120px] mt-1"
              />
            </div>
          </div>
        </motion.section>

        {/* Dataset & Backup */}
        <motion.section variants={staggerItem} className="dashboard-section">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <HardDrive className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <h2 className="text-base sm:text-lg font-semibold">Dataset & Backup</h2>
          </div>
          <DatasetManager />
        </motion.section>

        {/* Keamanan */}
        <motion.section variants={staggerItem} className="dashboard-section">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <h2 className="text-base sm:text-lg font-semibold">Keamanan</h2>
          </div>
          
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm sm:text-base">Aktifkan Passcode Gate</p>
                <p className="text-[10px] sm:text-sm text-muted-foreground">Minta passcode saat membuka aplikasi</p>
              </div>
              <Switch checked={gateEnabled} onCheckedChange={handleToggleGate} />
            </div>
          </div>
        </motion.section>

        {/* Reset */}
        <motion.section variants={staggerItem} className="dashboard-section border-destructive/50">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-destructive" />
            <h2 className="text-base sm:text-lg font-semibold text-destructive">Zona Berbahaya</h2>
          </div>
          
          <p className="text-[10px] sm:text-sm text-muted-foreground mb-3 sm:mb-4">
            Hapus semua data lokal termasuk passcode. Tindakan ini tidak dapat dibatalkan.
          </p>
          
          {showResetDialog ? (
            <div className="space-y-3 p-3 sm:p-4 bg-destructive/5 rounded-lg">
              <p className="text-xs sm:text-sm font-medium">Ketik "RESET" untuk konfirmasi:</p>
              <Input 
                value={resetConfirm} 
                onChange={(e) => setResetConfirm(e.target.value)}
                placeholder="RESET"
                className="max-w-[180px] sm:max-w-[200px]"
              />
              <div className="flex gap-2 flex-wrap">
                <Button variant="destructive" size="sm" onClick={handleResetAll} disabled={resetConfirm !== 'RESET'}>
                  Hapus Semua
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setShowResetDialog(false); setResetConfirm(''); }}>
                  Batal
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" size="sm" className="text-destructive border-destructive/50" onClick={() => setShowResetDialog(true)}>
              Reset Total Aplikasi
            </Button>
          )}
        </motion.section>
      </motion.div>
    </div>
  );
}
