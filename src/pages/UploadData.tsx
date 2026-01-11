// UploadData.tsx - wizard upload CSV dengan schema mapper (mobile-optimized)

import { useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, FileText, Check, AlertCircle, Trash2, Sparkles, Database, Hand, ChevronRight, ChevronLeft } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { parseCSV, normalizeUsers, normalizeEvents, normalizeRecommendations } from '@/lib/csv-parser';
import { generateAllMockData } from '@/lib/mock-data';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ErrorPreview } from '@/components/common/ErrorPreview';
import { DatasetManager } from '@/components/common/DatasetManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';

type Step = 'users' | 'events' | 'recommendations' | 'validate' | 'done';

export default function UploadData() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isMobile = useIsMobile();
  const { setUsers, setEvents, setRecommendations, saveDataset, columnMappings, setColumnMappings, settings } = useApp();
  
  const [currentStep, setCurrentStep] = useState<Step>('users');
  const [usersFile, setUsersFile] = useState<{ file: File; data: Record<string, unknown>[]; headers: string[] } | null>(null);
  const [eventsFile, setEventsFile] = useState<{ file: File; data: Record<string, unknown>[]; headers: string[] } | null>(null);
  const [recsFile, setRecsFile] = useState<{ file: File; data: Record<string, unknown>[]; headers: string[] } | null>(null);
  const [mappings, setMappings] = useState(columnMappings);
  const [validationResults, setValidationResults] = useState<{ users?: any; events?: any; recs?: any }>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [datasetName, setDatasetName] = useState(`Dataset ${new Date().toLocaleDateString('id-ID')}`);

  const wantDemo = searchParams.get('demo') === 'true';

  const handleFileUpload = async (type: 'users' | 'events' | 'recommendations', file: File) => {
    try {
      const result = await parseCSV(file);
      if (type === 'users') setUsersFile({ file, ...result });
      else if (type === 'events') setEventsFile({ file, ...result });
      else setRecsFile({ file, ...result });
      toast({ title: 'File berhasil dibaca', description: `${result.data.length} baris ditemukan` });
    } catch (error) {
      toast({ title: 'Gagal membaca file', description: String(error), variant: 'destructive' });
    }
  };

  const handleDrop = useCallback((type: 'users' | 'events' | 'recommendations') => (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      handleFileUpload(type, file);
    }
  }, []);

  const handleUseMockData = async () => {
    setIsProcessing(true);
    try {
      const mockData = generateAllMockData(settings.productMode as any);
      await setUsers(mockData.users);
      await setEvents(mockData.events);
      await setRecommendations(mockData.recommendations);
      await saveDataset('Data Contoh');
      toast({ title: 'Data contoh berhasil dimuat', description: `${mockData.users.length} users, ${mockData.events.length} events` });
      navigate('/');
    } catch (error) {
      toast({ title: 'Gagal memuat data contoh', variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleValidate = async () => {
    if (!usersFile || !eventsFile) return;
    
    setIsProcessing(true);
    try {
      const usersResult = normalizeUsers(usersFile.data, mappings.users);
      const validUserIds = new Set(usersResult.users.map(u => u.user_id));
      const eventsResult = normalizeEvents(eventsFile.data, mappings.events, validUserIds);
      let recsResult = null;
      if (recsFile) {
        recsResult = normalizeRecommendations(recsFile.data, mappings.recommendations, validUserIds);
      }
      setValidationResults({ users: usersResult, events: eventsResult, recs: recsResult });
      setCurrentStep('validate');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveData = async () => {
    if (!validationResults.users || !validationResults.events) return;
    
    setIsProcessing(true);
    try {
      await setUsers(validationResults.users.users);
      await setEvents(validationResults.events.events);
      if (validationResults.recs) {
        await setRecommendations(validationResults.recs.recommendations);
      }
      await setColumnMappings(mappings);
      await saveDataset(datasetName);
      
      toast({ title: 'Data berhasil disimpan!' });
      setCurrentStep('done');
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      toast({ title: 'Gagal menyimpan data', variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };

  const steps = [
    { id: 'users', label: 'Users', shortLabel: '1' },
    { id: 'events', label: 'Events', shortLabel: '2' },
    { id: 'recommendations', label: 'Rekomendasi', shortLabel: '3' },
    { id: 'validate', label: 'Validasi', shortLabel: '4' },
    { id: 'done', label: 'Selesai', shortLabel: '✓' }
  ];

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <TopBar title="Upload Data" />
      
      <div className="p-3 sm:p-6 max-w-5xl mx-auto">
        <Tabs defaultValue="upload" className="mb-6 sm:mb-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
              <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Upload</span>
            </TabsTrigger>
            <TabsTrigger value="datasets" className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
              <Database className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Datasets</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="datasets" className="mt-4 sm:mt-6">
            <DatasetManager />
          </TabsContent>
          
          <TabsContent value="upload" className="mt-4 sm:mt-6">
            {/* Mobile Progress Steps */}
            <div className="flex items-center justify-between mb-6 sm:mb-8 overflow-x-auto">
              {steps.map((step, idx) => (
                <div key={step.id} className="flex items-center flex-shrink-0">
                  <div className={cn(
                    'w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-all',
                    idx < currentStepIndex ? 'bg-primary text-primary-foreground' :
                    idx === currentStepIndex ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' :
                    'bg-muted text-muted-foreground'
                  )}>
                    {idx < currentStepIndex ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : isMobile ? step.shortLabel : idx + 1}
                  </div>
                  {idx < steps.length - 1 && (
                    <div className={cn(
                      'w-6 sm:w-12 h-0.5 mx-1 sm:mx-2 transition-colors',
                      idx < currentStepIndex ? 'bg-primary' : 'bg-muted'
                    )} />
                  )}
                </div>
              ))}
            </div>
            
            {/* Step label for mobile */}
            {isMobile && (
              <div className="text-center mb-4">
                <span className="text-sm font-medium text-primary">
                  {steps[currentStepIndex]?.label}
                </span>
              </div>
            )}

            {/* Quick Demo Button */}
            {(currentStep === 'users' && !usersFile) && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-lg bg-accent/50 border border-accent">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-medium flex items-center gap-2 text-sm sm:text-base">
                      <Sparkles className="h-4 w-4 text-primary" />
                      Ingin coba dulu?
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">Gunakan data contoh untuk melihat semua fitur</p>
                  </div>
                  <Button 
                    onClick={handleUseMockData} 
                    disabled={isProcessing} 
                    variant="secondary"
                    className="w-full sm:w-auto"
                  >
                    {isProcessing ? 'Memuat...' : 'Data Contoh'}
                  </Button>
                </div>
              </div>
            )}

            {/* Step Content */}
            {currentStep === 'users' && (
              <MobileFileUploadStep
                title="Upload Data Users"
                description="File CSV dengan kolom user_id dan signup_date"
                file={usersFile}
                headers={usersFile?.headers || []}
                mappings={mappings.users}
                requiredFields={['user_id', 'signup_date']}
                optionalFields={['channel', 'region', 'plan', 'segment']}
                onFileUpload={(f) => handleFileUpload('users', f)}
                onDrop={handleDrop('users')}
                onClear={() => setUsersFile(null)}
                onMappingChange={(field, value) => setMappings(prev => ({ ...prev, users: { ...prev.users, [field]: value } }))}
                onNext={() => setCurrentStep('events')}
                isMobile={isMobile}
              />
            )}

            {currentStep === 'events' && (
              <MobileFileUploadStep
                title="Upload Data Events"
                description="File CSV dengan kolom user_id, event_time, event_name"
                file={eventsFile}
                headers={eventsFile?.headers || []}
                mappings={mappings.events}
                requiredFields={['user_id', 'event_time', 'event_name']}
                optionalFields={['revenue', 'platform', 'quantity']}
                onFileUpload={(f) => handleFileUpload('events', f)}
                onDrop={handleDrop('events')}
                onClear={() => setEventsFile(null)}
                onMappingChange={(field, value) => setMappings(prev => ({ ...prev, events: { ...prev.events, [field]: value } }))}
                onNext={() => setCurrentStep('recommendations')}
                onBack={() => setCurrentStep('users')}
                isMobile={isMobile}
              />
            )}

            {currentStep === 'recommendations' && (
              <MobileFileUploadStep
                title="Upload Rekomendasi"
                description="Opsional - rekomendasi targeting per user"
                file={recsFile}
                headers={recsFile?.headers || []}
                mappings={mappings.recommendations}
                requiredFields={['user_id', 'action', 'priority']}
                optionalFields={['expected_profit', 'cost', 'confidence', 'reason']}
                onFileUpload={(f) => handleFileUpload('recommendations', f)}
                onDrop={handleDrop('recommendations')}
                onClear={() => setRecsFile(null)}
                onMappingChange={(field, value) => setMappings(prev => ({ ...prev, recommendations: { ...prev.recommendations, [field]: value } }))}
                onNext={handleValidate}
                onBack={() => setCurrentStep('events')}
                isOptional
                isLoading={isProcessing}
                isMobile={isMobile}
              />
            )}

            {currentStep === 'validate' && validationResults.users && validationResults.events && (
              <div className="space-y-4 sm:space-y-6">
                <h2 className="text-lg sm:text-xl font-semibold">Hasil Validasi</h2>
                
                <div className="space-y-3 sm:space-y-4">
                  <ErrorPreview 
                    title="Users" 
                    validation={validationResults.users.validation}
                    rawData={usersFile?.data}
                  />
                  <ErrorPreview 
                    title="Events" 
                    validation={validationResults.events.validation}
                    rawData={eventsFile?.data}
                  />
                  {validationResults.recs && (
                    <ErrorPreview 
                      title="Rekomendasi" 
                      validation={validationResults.recs.validation}
                      rawData={recsFile?.data}
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Dataset</label>
                  <Input 
                    value={datasetName} 
                    onChange={(e) => setDatasetName(e.target.value)} 
                    placeholder="Nama dataset"
                    className="text-base"
                  />
                </div>

                <div className="flex gap-2 sm:gap-3">
                  <Button variant="outline" onClick={() => setCurrentStep('recommendations')} className="flex-1 sm:flex-none">
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Kembali
                  </Button>
                  <Button onClick={handleSaveData} disabled={isProcessing} className="flex-1 sm:flex-none">
                    {isProcessing ? 'Menyimpan...' : 'Simpan'}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 'done' && (
              <div className="text-center py-8 sm:py-12">
                <div className="mx-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                  <Check className="h-7 w-7 sm:h-8 sm:w-8 text-green-500" />
                </div>
                <h2 className="text-lg sm:text-xl font-semibold mb-2">Data Berhasil Disimpan!</h2>
                <p className="text-sm text-muted-foreground">Mengalihkan ke dashboard...</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

interface MobileFileUploadStepProps {
  title: string;
  description: string;
  file: { file: File; data: Record<string, unknown>[]; headers: string[] } | null;
  headers: string[];
  mappings: Record<string, string>;
  requiredFields: string[];
  optionalFields: string[];
  onFileUpload: (f: File) => void;
  onDrop: (e: React.DragEvent) => void;
  onClear: () => void;
  onMappingChange: (field: string, value: string) => void;
  onNext: () => void;
  onBack?: () => void;
  isOptional?: boolean;
  isLoading?: boolean;
  isMobile: boolean;
}

function MobileFileUploadStep({ 
  title, 
  description, 
  file, 
  headers, 
  mappings, 
  requiredFields, 
  optionalFields, 
  onFileUpload, 
  onDrop, 
  onClear, 
  onMappingChange, 
  onNext, 
  onBack, 
  isOptional, 
  isLoading,
  isMobile 
}: MobileFileUploadStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const handleTouchUpload = () => {
    fileInputRef.current?.click();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDropWithState = (e: React.DragEvent) => {
    setIsDragActive(false);
    onDrop(e);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-semibold">{title}</h2>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">{description}</p>
      </div>

      {!file ? (
        <div
          className={cn(
            'relative border-2 border-dashed rounded-2xl transition-all duration-200',
            'min-h-[200px] sm:min-h-[240px] flex flex-col items-center justify-center',
            isDragActive 
              ? 'border-primary bg-primary/5 scale-[1.02]' 
              : 'border-border hover:border-primary/50',
            'cursor-pointer active:scale-[0.98]'
          )}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDropWithState}
          onClick={handleTouchUpload}
        >
          {/* Visual feedback for touch */}
          <div className={cn(
            'absolute inset-0 rounded-2xl transition-opacity',
            'bg-gradient-to-b from-primary/5 to-transparent',
            isDragActive ? 'opacity-100' : 'opacity-0'
          )} />
          
          <div className="relative flex flex-col items-center p-6 text-center">
            {/* Icon with animation */}
            <div className={cn(
              'mb-4 p-4 rounded-2xl transition-all duration-300',
              isDragActive 
                ? 'bg-primary/20 scale-110' 
                : 'bg-muted'
            )}>
              {isMobile ? (
                <Hand className={cn(
                  'h-10 w-10 sm:h-12 sm:w-12 transition-colors',
                  isDragActive ? 'text-primary' : 'text-muted-foreground'
                )} />
              ) : (
                <Upload className={cn(
                  'h-10 w-10 sm:h-12 sm:w-12 transition-colors',
                  isDragActive ? 'text-primary' : 'text-muted-foreground'
                )} />
              )}
            </div>
            
            <p className="font-medium text-sm sm:text-base">
              {isMobile ? 'Ketuk untuk pilih file' : 'Drag & drop file CSV'}
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {isMobile ? 'atau drag & drop dari app lain' : 'atau klik untuk browse'}
            </p>
            
            {/* Mobile hint */}
            {isMobile && (
              <div className="mt-4 px-3 py-1.5 bg-muted rounded-full">
                <span className="text-[10px] text-muted-foreground">Format: .csv</span>
              </div>
            )}
          </div>
          
          <input 
            ref={fileInputRef}
            type="file" 
            accept=".csv" 
            className="hidden" 
            onChange={(e) => e.target.files?.[0] && onFileUpload(e.target.files[0])} 
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* File info card */}
          <div className="flex items-center justify-between p-3 sm:p-4 bg-muted/50 rounded-xl border border-border">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm sm:text-base truncate">{file.file.name}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">{file.data.length} baris</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClear} className="flex-shrink-0">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>

          {/* Column Mapping */}
          <div className="space-y-3">
            <h3 className="font-medium text-sm sm:text-base">Mapping Kolom</h3>
            <div className="grid gap-2 sm:gap-3">
              {requiredFields.map((field: string) => (
                <div key={field} className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm w-24 sm:w-32 flex-shrink-0 font-medium">
                    {field} <span className="text-destructive">*</span>
                  </span>
                  <Select value={mappings[field]} onValueChange={(v) => onMappingChange(field, v)}>
                    <SelectTrigger className="flex-1 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {headers.map((h: string) => (
                        <SelectItem key={h} value={h}>{h}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
              
              {/* Collapsible optional fields on mobile */}
              <details className="group">
                <summary className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground cursor-pointer list-none">
                  <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
                  <span>Kolom opsional ({optionalFields.length})</span>
                </summary>
                <div className="mt-2 space-y-2 pl-6">
                  {optionalFields.map((field: string) => (
                    <div key={field} className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm w-24 sm:w-32 flex-shrink-0 text-muted-foreground">{field}</span>
                      <Select value={mappings[field] || ''} onValueChange={(v) => onMappingChange(field, v)}>
                        <SelectTrigger className="flex-1 text-sm">
                          <SelectValue placeholder="(kosong)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">(kosong)</SelectItem>
                          {headers.map((h: string) => (
                            <SelectItem key={h} value={h}>{h}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </div>
        </div>
      )}

      {/* Navigation buttons - sticky on mobile */}
      <div className={cn(
        'flex gap-2 sm:gap-3 pt-2',
        isMobile && 'sticky bottom-20 bg-background/95 backdrop-blur-sm py-3 -mx-3 px-3 border-t border-border'
      )}>
        {onBack && (
          <Button variant="outline" onClick={onBack} className="flex-1 sm:flex-none">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Kembali
          </Button>
        )}
        <Button 
          onClick={onNext} 
          disabled={(!file && !isOptional) || isLoading}
          className="flex-1 sm:flex-none"
        >
          {isLoading ? 'Memproses...' : isOptional && !file ? 'Lewati' : 'Lanjutkan'}
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}

function ValidationCard({ title, result }: { title: string; result: any }) {
  const hasErrors = result.errors.length > 0;
  return (
    <div className={cn('p-3 sm:p-4 rounded-lg border', hasErrors ? 'border-warning bg-warning/5' : 'border-green-500 bg-green-500/5')}>
      <div className="flex items-center gap-2 mb-2">
        {hasErrors ? <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-warning" /> : <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />}
        <h3 className="font-medium text-sm sm:text-base">{title}</h3>
      </div>
      <div className="text-xs sm:text-sm space-y-1">
        <p>Total: {result.summary.totalRows} baris</p>
        <p className="text-green-600">Valid: {result.summary.validRows} baris</p>
        {result.summary.invalidRows > 0 && <p className="text-warning">Invalid: {result.summary.invalidRows} baris</p>}
      </div>
    </div>
  );
}
