// Recommendations.tsx - halaman rekomendasi lengkap (responsive)

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, Upload, Search, Filter, Download, Edit2, CheckCircle, XCircle, Clock, Tag } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/common/EmptyState';
import { NotesDialog } from '@/components/common/NotesDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useApp } from '@/contexts/AppContext';
import { exportRecommendations } from '@/lib/export';
import { cn } from '@/lib/utils';
import type { Recommendation } from '@/lib/types';
import { staggerContainer, staggerItem } from '@/components/common/PageTransition';

export default function RecommendationsPage() {
  const navigate = useNavigate();
  const { recommendations, dataLoaded, updateRecommendation } = useApp();
  
  // states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'profit' | 'confidence'>('priority');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);

  // get unique values buat filter
  const uniqueActions = useMemo(() => [...new Set(recommendations.map(r => r.action))], [recommendations]);
  const uniqueTags = useMemo(() => {
    const tags = new Set<string>();
    recommendations.forEach(r => r.tags?.forEach(t => tags.add(t)));
    return [...tags];
  }, [recommendations]);

  // filter & sort
  const filteredRecs = useMemo(() => {
    let result = [...recommendations];
    
    // search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(r => 
        r.user_id.toLowerCase().includes(q) ||
        r.action.toLowerCase().includes(q) ||
        r.reason?.toLowerCase().includes(q) ||
        r.notes?.toLowerCase().includes(q) ||
        r.tags?.some(t => t.includes(q))
      );
    }
    
    // filter status
    if (statusFilter !== 'all') {
      result = result.filter(r => r.status === statusFilter);
    }
    
    // filter action
    if (actionFilter !== 'all') {
      result = result.filter(r => r.action === actionFilter);
    }
    
    // filter tag
    if (tagFilter !== 'all') {
      result = result.filter(r => r.tags?.includes(tagFilter));
    }
    
    // sort
    result.sort((a, b) => {
      if (sortBy === 'priority') return b.priority - a.priority;
      if (sortBy === 'profit') return (b.expected_profit || 0) - (a.expected_profit || 0);
      if (sortBy === 'confidence') return (b.confidence || 0) - (a.confidence || 0);
      return 0;
    });
    
    return result;
  }, [recommendations, searchQuery, statusFilter, actionFilter, tagFilter, sortBy]);

  // handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredRecs.map(r => r.user_id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (userId: string, checked: boolean) => {
    const newSet = new Set(selectedIds);
    if (checked) {
      newSet.add(userId);
    } else {
      newSet.delete(userId);
    }
    setSelectedIds(newSet);
  };

  const handleBulkStatusChange = (status: Recommendation['status']) => {
    selectedIds.forEach(userId => {
      updateRecommendation(userId, { status });
    });
    setSelectedIds(new Set());
  };

  const handleOpenNotes = (rec: Recommendation) => {
    setSelectedRec(rec);
    setNotesDialogOpen(true);
  };

  const handleSaveNotes = (userId: string, notes: string, tags: string[]) => {
    updateRecommendation(userId, { notes, tags });
  };

  const handleExport = () => {
    if (selectedIds.size > 0) {
      const selected = recommendations.filter(r => selectedIds.has(r.user_id));
      exportRecommendations(selected);
    } else {
      exportRecommendations(filteredRecs);
    }
  };

  const formatCurrency = (v: number | null) => 
    v ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v) : '-';

  const getStatusIcon = (status: Recommendation['status']) => {
    if (status === 'sudah_ditarget') return <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-success" />;
    if (status === 'ditolak') return <XCircle className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />;
    return <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />;
  };

  if (!dataLoaded || recommendations.length === 0) {
    return (
      <div className="min-h-screen">
        <TopBar title="Rekomendasi" />
        <EmptyState 
          icon={Target} 
          title="Belum ada rekomendasi" 
          description="Upload file recommendations.csv atau gunakan data contoh untuk melihat rekomendasi targeting." 
          action={{ label: 'Upload Data', onClick: () => navigate('/upload') }} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden">
      <TopBar title="Rekomendasi" onExport={handleExport} exportLabel={selectedIds.size > 0 ? `Export ${selectedIds.size}` : 'Export'} />
      
      <div className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 w-full max-w-full min-w-0">
        {/* Filters & Search */}
        <motion.div 
          className="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:flex-wrap sm:items-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="relative flex-1 min-w-0 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari user, action..."
              className="pl-9 h-9 text-sm"
            />
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[110px] sm:w-[130px] h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="belum_ditarget">Belum</SelectItem>
                <SelectItem value="sudah_ditarget">Sudah</SelectItem>
                <SelectItem value="ditolak">Ditolak</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-[100px] sm:w-[120px] h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua</SelectItem>
                {uniqueActions.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
              <SelectTrigger className="w-[100px] sm:w-[120px] h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="profit">Profit</SelectItem>
                <SelectItem value="confidence">Confidence</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Bulk Actions */}
        {selectedIds.size > 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-accent/50 rounded-lg flex-wrap"
          >
            <span className="text-xs sm:text-sm font-medium">{selectedIds.size} dipilih</span>
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleBulkStatusChange('sudah_ditarget')}>
              <CheckCircle className="h-3 w-3 mr-1" /> Sudah
            </Button>
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleBulkStatusChange('ditolak')}>
              <XCircle className="h-3 w-3 mr-1" /> Tolak
            </Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setSelectedIds(new Set())}>
              Batal
            </Button>
          </motion.div>
        )}

        {/* Stats */}
        <div className="flex gap-3 sm:gap-4 text-[10px] sm:text-sm text-muted-foreground flex-wrap">
          <span>Total: {filteredRecs.length}</span>
          <span>Belum: {filteredRecs.filter(r => r.status === 'belum_ditarget').length}</span>
          <span>Sudah: {filteredRecs.filter(r => r.status === 'sudah_ditarget').length}</span>
        </div>

        {/* Table - Mobile Card View & Desktop Table */}
        <div className="dashboard-section p-0 sm:p-0">
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="data-table text-xs sm:text-sm">
              <thead>
                <tr>
                  <th className="w-8">
                    <Checkbox 
                      checked={selectedIds.size === filteredRecs.length && filteredRecs.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th>User ID</th>
                  <th>Action</th>
                  <th>Priority</th>
                  <th className="hidden md:table-cell">Profit</th>
                  <th className="hidden lg:table-cell">Confidence</th>
                  <th>Status</th>
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody>
                {filteredRecs.slice(0, 100).map((rec) => (
                  <tr key={rec.user_id} className={cn(selectedIds.has(rec.user_id) && 'bg-accent/30')}>
                    <td>
                      <Checkbox 
                        checked={selectedIds.has(rec.user_id)}
                        onCheckedChange={(c) => handleSelectOne(rec.user_id, c as boolean)}
                      />
                    </td>
                    <td>
                      <button 
                        onClick={() => navigate(`/user/${rec.user_id}`)}
                        className="font-mono text-xs text-primary hover:underline truncate max-w-[100px]"
                      >
                        {rec.user_id}
                      </button>
                    </td>
                    <td>
                      <Badge variant="secondary" className="text-xs">{rec.action}</Badge>
                    </td>
                    <td className="font-medium">{rec.priority}</td>
                    <td className="hidden md:table-cell">{formatCurrency(rec.expected_profit)}</td>
                    <td className="hidden lg:table-cell">
                      {rec.confidence && (
                        <span className="text-xs">{(rec.confidence * 100).toFixed(0)}%</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(rec.status)}
                      </div>
                    </td>
                    <td>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleOpenNotes(rec)}>
                        <Edit2 className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <motion.div 
            className="sm:hidden space-y-2 p-2"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {filteredRecs.slice(0, 50).map((rec) => (
              <motion.div 
                key={rec.user_id} 
                variants={staggerItem}
                className={cn(
                  "p-3 rounded-lg border bg-card",
                  selectedIds.has(rec.user_id) && 'ring-2 ring-primary'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Checkbox 
                      checked={selectedIds.has(rec.user_id)}
                      onCheckedChange={(c) => handleSelectOne(rec.user_id, c as boolean)}
                    />
                    <button 
                      onClick={() => navigate(`/user/${rec.user_id}`)}
                      className="font-mono text-xs text-primary hover:underline truncate"
                    >
                      {rec.user_id}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(rec.status)}
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleOpenNotes(rec)}>
                      <Edit2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <Badge variant="secondary">{rec.action}</Badge>
                  <span className="text-muted-foreground">P{rec.priority}</span>
                  {rec.expected_profit && (
                    <span className="font-medium text-success">{formatCurrency(rec.expected_profit)}</span>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
          
          {filteredRecs.length > 100 && (
            <p className="text-center text-xs sm:text-sm text-muted-foreground py-3 sm:py-4">
              Menampilkan 100 dari {filteredRecs.length} rekomendasi
            </p>
          )}
        </div>
      </div>

      <NotesDialog
        recommendation={selectedRec}
        open={notesDialogOpen}
        onOpenChange={setNotesDialogOpen}
        onSave={handleSaveNotes}
      />
    </div>
  );
}
