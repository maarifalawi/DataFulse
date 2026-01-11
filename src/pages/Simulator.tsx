// Simulator.tsx - Budget simulator (responsive)

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calculator, Upload, DollarSign, Users, TrendingUp, Download, AlertCircle, Settings, Play } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/common/EmptyState';
import { KPICard } from '@/components/common/KPICard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { useApp } from '@/contexts/AppContext';
import { exportSelectedTargets } from '@/lib/export';
import { formatCurrencyCompact } from '@/lib/utils';
import { filterUsersBySegments } from '@/lib/metrics';
import type { Recommendation } from '@/lib/types';
import { staggerContainer, staggerItem } from '@/components/common/PageTransition';

interface SimulationResult {
  selectedTargets: Recommendation[];
  totalCost: number;
  expectedRevenue: number;
  expectedProfit: number;
  allocationByAction: Record<string, { count: number; cost: number; profit: number }>;
}

export default function SimulatorPage() {
  const navigate = useNavigate();
  const { users, events, recommendations, settings, filters, dataLoaded } = useApp();
  
  const [budget, setBudget] = useState(10000000);
  const [selectedActions, setSelectedActions] = useState<Set<string>>(new Set(['voucher', 'reminder', 'call_cs', 'retargeting']));
  const [costOverrides, setCostOverrides] = useState<Record<string, number>>(settings.defaultCostPerAction);
  const [objective, setObjective] = useState<'profit' | 'revenue'>('profit');
  const [useGlobalFilters, setUseGlobalFilters] = useState(false);
  const [minConfidence, setMinConfidence] = useState(0);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const uniqueActions = useMemo(() => [...new Set(recommendations.map(r => r.action))], [recommendations]);

  const runSimulation = () => {
    setIsSimulating(true);
    let candidates = [...recommendations].filter(r => selectedActions.has(r.action));
    if (minConfidence > 0) candidates = candidates.filter(r => (r.confidence || 0) >= minConfidence);
    if (useGlobalFilters) {
      const filteredUsers = filterUsersBySegments(users, filters);
      const validUserIds = new Set(filteredUsers.map(u => u.user_id));
      candidates = candidates.filter(r => validUserIds.has(r.user_id));
    }
    
    candidates = candidates.map(r => {
      const cost = costOverrides[r.action] || settings.defaultCostPerAction[r.action] || 1000;
      let expectedProfit = r.expected_profit;
      if (expectedProfit === null || expectedProfit === undefined) {
        if (r.expected_incremental_revenue !== null && r.expected_incremental_revenue !== undefined) {
          expectedProfit = r.expected_incremental_revenue * (settings.defaultMarginPercent / 100) - cost;
        } else {
          const avgARPU = events.reduce((sum, e) => sum + e.revenue, 0) / users.length;
          const uplift = r.expected_uplift_pct || settings.fallbackUpliftPercent;
          expectedProfit = avgARPU * (uplift / 100) * (settings.defaultMarginPercent / 100) - cost;
        }
      }
      return { ...r, cost, expected_profit: expectedProfit };
    });
    
    candidates.sort((a, b) => objective === 'profit' ? (b.expected_profit || 0) - (a.expected_profit || 0) : (b.expected_incremental_revenue || 0) - (a.expected_incremental_revenue || 0));
    
    const selected: Recommendation[] = [];
    let totalCost = 0, expectedRevenue = 0, expectedProfit = 0;
    const allocationByAction: Record<string, { count: number; cost: number; profit: number }> = {};
    
    for (const candidate of candidates) {
      const cost = candidate.cost || costOverrides[candidate.action] || 1000;
      if (totalCost + cost <= budget) {
        selected.push(candidate);
        totalCost += cost;
        expectedRevenue += candidate.expected_incremental_revenue || 0;
        expectedProfit += candidate.expected_profit || 0;
        if (!allocationByAction[candidate.action]) allocationByAction[candidate.action] = { count: 0, cost: 0, profit: 0 };
        allocationByAction[candidate.action].count++;
        allocationByAction[candidate.action].cost += cost;
        allocationByAction[candidate.action].profit += candidate.expected_profit || 0;
      }
    }
    
    setResult({ selectedTargets: selected, totalCost, expectedRevenue, expectedProfit, allocationByAction });
    setIsSimulating(false);
  };

  const handleExport = () => { if (result) exportSelectedTargets(result.selectedTargets, { totalBudget: formatCurrency(budget), usersTargeted: result.selectedTargets.length, totalCost: formatCurrency(result.totalCost), expectedRevenue: formatCurrency(result.expectedRevenue), expectedProfit: formatCurrency(result.expectedProfit) }); };
  const formatCurrency = (v: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v);
  const formatCurrencyForCard = (v: number) => formatCurrencyCompact(v);
  const toggleAction = (action: string) => { const newSet = new Set(selectedActions); newSet.has(action) ? newSet.delete(action) : newSet.add(action); setSelectedActions(newSet); };

  if (!dataLoaded || recommendations.length === 0) {
    return (
      <div className="min-h-screen">
        <TopBar title="Budget Simulator" />
        <EmptyState icon={Calculator} title="Belum ada data" description="Upload data rekomendasi untuk menggunakan simulator." action={{ label: 'Upload Data', onClick: () => navigate('/upload') }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden">
      <TopBar title="Budget Simulator" onExport={result ? handleExport : undefined} />
      
      <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 w-full max-w-full min-w-0">
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          {/* Config */}
          <div className="lg:col-span-1 space-y-4">
            <div className="dashboard-section">
              <h3 className="text-xs sm:text-sm font-semibold mb-3 flex items-center gap-2"><Settings className="h-4 w-4" /> Konfigurasi</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-medium">Budget</label>
                  <Input type="number" value={budget} onChange={(e) => setBudget(parseInt(e.target.value) || 0)} className="font-mono text-sm" />
                  <Slider value={[budget]} onValueChange={([v]) => setBudget(v)} min={1000000} max={100000000} step={1000000} />
                  <p className="text-[10px] sm:text-xs text-muted-foreground">{formatCurrency(budget)}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-medium">Actions</label>
                  <div className="space-y-2">
                    {uniqueActions.slice(0, 5).map(action => (
                      <div key={action} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2"><Checkbox checked={selectedActions.has(action)} onCheckedChange={() => toggleAction(action)} /><span className="text-xs sm:text-sm truncate">{action}</span></div>
                        <Input type="number" value={costOverrides[action] || settings.defaultCostPerAction[action] || 1000} onChange={(e) => setCostOverrides(prev => ({ ...prev, [action]: parseInt(e.target.value) || 0 }))} className="w-20 h-7 text-xs" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between"><label className="text-xs sm:text-sm font-medium">Global Filters</label><Switch checked={useGlobalFilters} onCheckedChange={setUseGlobalFilters} /></div>
                <Button onClick={runSimulation} className="w-full gap-2" size="sm" disabled={isSimulating}><Play className="h-4 w-4" />{isSimulating ? 'Menghitung...' : 'Simulasi'}</Button>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-4">
            {result ? (
              <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-4">
                <motion.div variants={staggerItem} className="grid gap-2 sm:gap-3 grid-cols-2 md:grid-cols-4 w-full">
                  <div className="min-w-0"><KPICard title="Users" value={result.selectedTargets.length.toLocaleString()} icon={Users} variant="mint" /></div>
                  <div className="min-w-0"><KPICard title="Cost" value={formatCurrencyForCard(result.totalCost)} icon={DollarSign} variant="peach" /></div>
                  <div className="min-w-0"><KPICard title="Revenue" value={formatCurrencyForCard(result.expectedRevenue)} icon={TrendingUp} variant="lavender" /></div>
                  <div className="min-w-0"><KPICard title="Profit" value={formatCurrencyForCard(result.expectedProfit)} subtitle={`ROI: ${result.totalCost > 0 ? ((result.expectedProfit / result.totalCost) * 100).toFixed(0) : 0}%`} icon={DollarSign} variant="sky" /></div>
                </motion.div>
                <motion.div variants={staggerItem} className="dashboard-section">
                  <h3 className="text-xs sm:text-sm font-semibold mb-3">Alokasi per Action</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Object.entries(result.allocationByAction).map(([action, data]) => (
                      <div key={action} className="p-2 sm:p-3 rounded-lg bg-muted/50">
                        <div className="flex justify-between mb-1"><Badge variant="secondary" className="text-xs">{action}</Badge><span className="text-xs font-medium">{data.count}</span></div>
                        <div className="text-[10px] text-muted-foreground">Profit: {formatCurrency(data.profit)}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <div className="dashboard-section flex flex-col items-center justify-center py-12 sm:py-16">
                <Calculator className="h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground/30 mb-4" />
                <h3 className="text-sm sm:text-lg font-medium mb-2">Belum Ada Hasil</h3>
                <p className="text-xs sm:text-sm text-muted-foreground text-center max-w-md">Atur konfigurasi lalu klik "Simulasi"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
