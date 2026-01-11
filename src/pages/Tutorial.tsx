// Tutorial.tsx - Halaman tutorial lengkap dan detail

import React, { useState } from 'react';
import { 
  BookOpen, 
  Upload, 
  LayoutDashboard, 
  TrendingUp, 
  PieChart, 
  Target, 
  Calculator,
  Database,
  Settings,
  Filter,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  Play,
  FileText,
  Users,
  Calendar,
  BarChart3,
  Zap
} from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useOnboardingContext } from '@/contexts/OnboardingContext';
import { ColumnSpecList, userColumnSpecs, eventColumnSpecs } from '@/components/common/ColumnSpecCard';

// Table of Contents data
const tableOfContents = [
  { id: 'intro', title: 'Pengenalan', icon: BookOpen },
  { id: 'quick-start', title: 'Quick Start', icon: Zap },
  { id: 'upload', title: 'Upload Data', icon: Upload },
  { id: 'overview', title: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'cohort', title: 'Cohort Retention', icon: TrendingUp },
  { id: 'segmentation', title: 'Segmentasi', icon: PieChart },
  { id: 'recommendations', title: 'Rekomendasi', icon: Target },
  { id: 'simulator', title: 'Budget Simulator', icon: Calculator },
  { id: 'datasets', title: 'Dataset Manager', icon: Database },
  { id: 'settings', title: 'Pengaturan', icon: Settings },
  { id: 'filters', title: 'Filter Global', icon: Filter },
  { id: 'faq', title: 'FAQ', icon: HelpCircle },
];

// Sample CSV content
const sampleUsersCsv = `user_id,signup_date,channel,region,plan,segment
USR001,2024-01-15,organic,Jakarta,premium,high_value
USR002,2024-01-16,paid,Surabaya,free,new_user
USR003,2024-01-17,referral,Bandung,enterprise,vip`;

const sampleEventsCsv = `user_id,event_time,event_name,revenue,platform,quantity
USR001,2024-01-20 14:30:00,purchase,150000,web,2
USR001,2024-01-21 09:15:00,view_item,0,ios,1
USR002,2024-01-18 16:45:00,add_to_cart,0,android,3`;

function CodeBlock({ code, language = 'csv' }: { code: string; language?: string }) {
  return (
    <div className="relative rounded-lg bg-muted/50 border overflow-hidden max-w-full">
      <div className="flex items-center justify-between px-3 md:px-4 py-2 bg-muted/80 border-b min-w-0">
        <span className="text-xs font-medium text-muted-foreground uppercase truncate">{language}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 text-xs flex-shrink-0"
          onClick={() => navigator.clipboard.writeText(code)}
        >
          Copy
        </Button>
      </div>
      <pre className="p-3 md:p-4 overflow-x-auto text-xs md:text-sm max-w-full">
        <code className="block min-w-max">{code}</code>
      </pre>
    </div>
  );
}

const TipBox = React.forwardRef<HTMLDivElement, { children: React.ReactNode; type?: 'info' | 'warning' | 'success' }>(
  ({ children, type = 'info' }, ref) => {
    const styles = {
      info: 'bg-info/10 border-info/30 text-info',
      warning: 'bg-warning/10 border-warning/30 text-warning-foreground',
      success: 'bg-success/10 border-success/30 text-success',
    };

    const icons = {
      info: Lightbulb,
      warning: AlertCircle,
      success: CheckCircle2,
    };

    const Icon = icons[type];

    return (
      <div ref={ref} className={cn('flex gap-3 p-3 sm:p-4 rounded-lg border', styles[type])}>
        <Icon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm leading-relaxed">{children}</div>
      </div>
    );
  }
);
TipBox.displayName = 'TipBox';

function StepCard({ number, title, description, children }: { 
  number: number; 
  title: string; 
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 md:gap-4">
      <div className="flex h-7 w-7 md:h-8 md:w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-xs md:text-sm">
        {number}
      </div>
      <div className="flex-1 space-y-2 min-w-0">
        <h4 className="font-semibold text-foreground text-sm md:text-base">{title}</h4>
        {description && <p className="text-xs md:text-sm text-muted-foreground">{description}</p>}
        {children}
      </div>
    </div>
  );
}

export default function TutorialPage() {
  const [activeSection, setActiveSection] = useState('intro');
  const { startTutorial, resetOnboarding } = useOnboardingContext();

  const handleStartInteractiveTutorial = () => {
    resetOnboarding();
    setTimeout(() => startTutorial(), 100);
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] w-full overflow-x-hidden">
      <TopBar title="Tutorial & Panduan" />
      
      <div className="flex flex-1 flex-col lg:flex-row w-full overflow-hidden">
        {/* Mobile TOC - Collapsible */}
        <div className="lg:hidden px-4 py-3 border-b bg-muted/20 w-full">
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer list-none">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary shrink-0" />
                <span className="font-semibold text-sm">Daftar Isi</span>
              </div>
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 shrink-0" />
            </summary>
            <nav className="mt-3 grid grid-cols-2 gap-1.5">
              {tableOfContents.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={cn(
                      'flex items-center gap-2 px-2.5 py-2 text-xs rounded-lg transition-colors text-left',
                      activeSection === item.id
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </nav>
            <Button 
              onClick={handleStartInteractiveTutorial}
              className="w-full gap-2 mt-3"
              size="sm"
            >
              <Play className="h-4 w-4" />
              Tutorial Interaktif
            </Button>
          </details>
        </div>

        {/* Desktop Sidebar Table of Contents */}
        <aside className="hidden lg:block w-64 border-r bg-muted/20 shrink-0">
          <div className="sticky top-16 p-4">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-5 w-5 text-primary shrink-0" />
              <h2 className="font-semibold">Daftar Isi</h2>
            </div>
            <nav className="space-y-1">
              {tableOfContents.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left',
                      activeSection === item.id
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </nav>

            <Separator className="my-4" />

            <Button 
              onClick={handleStartInteractiveTutorial}
              className="w-full gap-2"
              size="sm"
            >
              <Play className="h-4 w-4" />
              Tutorial Interaktif
            </Button>
          </div>
        </aside>

        {/* Main Content - Full width scroll */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="w-full max-w-4xl mx-auto px-4 py-6 md:px-6 md:py-8 pb-8 space-y-8 md:space-y-12">
            
            {/* Introduction */}
            <section id="intro" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Pengenalan</Badge>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground break-words">
                  Selamat Datang di Decision Dashboard
                </h1>
                <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
                  Platform analitik untuk membantu Anda membuat keputusan bisnis yang lebih cerdas berdasarkan data.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="kpi-card-mint">
                  <CardHeader className="pb-2">
                    <TrendingUp className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-lg">Retention Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Pahami pola aktivitas pelanggan dan identifikasi cohort dengan performa terbaik
                    </p>
                  </CardContent>
                </Card>

                <Card className="kpi-card-lavender">
                  <CardHeader className="pb-2">
                    <Target className="h-8 w-8 text-secondary-foreground mb-2" />
                    <CardTitle className="text-lg">Smart Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Dapatkan rekomendasi aksi yang dipersonalisasi untuk setiap pelanggan
                    </p>
                  </CardContent>
                </Card>

                <Card className="kpi-card-peach">
                  <CardHeader className="pb-2">
                    <Calculator className="h-8 w-8 text-accent-foreground mb-2" />
                    <CardTitle className="text-lg">Budget Optimization</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Simulasikan alokasi budget untuk memaksimalkan ROI campaign
                    </p>
                  </CardContent>
                </Card>
              </div>

              <TipBox type="info">
                <strong>Privasi Terjamin:</strong> Semua data Anda tersimpan secara lokal di browser. 
                Tidak ada data yang dikirim ke server eksternal.
              </TipBox>
            </section>

            <Separator />

            {/* Quick Start */}
            <section id="quick-start" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Quick Start</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Mulai dalam 5 Menit</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Ikuti langkah-langkah berikut untuk memulai menggunakan Decision Dashboard.
                </p>
              </div>

              <div className="space-y-6">
                <StepCard 
                  number={1} 
                  title="Siapkan Data Anda"
                  description="Pastikan Anda memiliki file CSV dengan data users dan events. Lihat format yang dibutuhkan di bagian Upload Data."
                />

                <StepCard 
                  number={2} 
                  title="Upload Data"
                  description="Buka halaman Upload Data dari sidebar, pilih file CSV Anda, dan sistem akan memvalidasi formatnya secara otomatis."
                />

                <StepCard 
                  number={3} 
                  title="Konfigurasi Pengaturan"
                  description="Sesuaikan pengaturan seperti event names, window period, dan cost per action sesuai dengan bisnis Anda."
                />

                <StepCard 
                  number={4} 
                  title="Explore Dashboard"
                  description="Jelajahi Overview untuk melihat ringkasan KPI, Cohort untuk analisis retention, dan Rekomendasi untuk action items."
                />

                <StepCard 
                  number={5} 
                  title="Generate Reports"
                  description="Gunakan tombol Report di TopBar untuk menghasilkan laporan HTML yang bisa di-download atau di-share."
                />
              </div>

              <div className="flex gap-3">
                <Button onClick={handleStartInteractiveTutorial} className="gap-2">
                  <Play className="h-4 w-4" />
                  Mulai Tutorial Interaktif
                </Button>
                <Button variant="outline" className="gap-2" asChild>
                  <a href="/upload">
                    <Upload className="h-4 w-4" />
                    Upload Data Sekarang
                  </a>
                </Button>
              </div>
            </section>

            <Separator />

            {/* Upload Data */}
            <section id="upload" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Upload Data</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Cara Upload Data</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Decision Dashboard membutuhkan dua jenis data: Users dan Events.
                </p>
              </div>

              <Tabs defaultValue="users" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="users" className="gap-2">
                    <Users className="h-4 w-4" />
                    Data Users
                  </TabsTrigger>
                  <TabsTrigger value="events" className="gap-2">
                    <Calendar className="h-4 w-4" />
                    Data Events
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="users" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Format CSV Users</CardTitle>
                      <CardDescription>
                        Data profil pelanggan Anda dengan informasi demografis dan segmentasi
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ColumnSpecList columns={userColumnSpecs} />

                      <div className="space-y-2">
                        <h4 className="font-medium">Contoh File CSV:</h4>
                        <CodeBlock code={sampleUsersCsv} />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="events" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Format CSV Events</CardTitle>
                      <CardDescription>
                        Data aktivitas/transaksi pelanggan Anda
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ColumnSpecList columns={eventColumnSpecs} />

                      <div className="space-y-2">
                        <h4 className="font-medium">Contoh File CSV:</h4>
                        <CodeBlock code={sampleEventsCsv} />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              <TipBox type="warning">
                <strong>Perhatian:</strong> Pastikan kolom <code>user_id</code> di file Events cocok dengan 
                <code>user_id</code> di file Users. Data yang tidak cocok akan diabaikan.
              </TipBox>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-warning" />
                    Error Handling
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p>Saat upload, sistem akan memvalidasi data Anda dan menampilkan:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li><strong>Error:</strong> Baris yang tidak valid dan harus diperbaiki</li>
                    <li><strong>Warning:</strong> Potensi masalah yang sebaiknya dicek</li>
                    <li><strong>Preview:</strong> Tampilan baris yang bermasalah</li>
                    <li><strong>Download Report:</strong> File detail semua error untuk diperbaiki</li>
                  </ul>
                </CardContent>
              </Card>
            </section>

            <Separator />

            {/* Overview Dashboard */}
            <section id="overview" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Overview Dashboard</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Memahami Overview</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Halaman Overview menampilkan ringkasan KPI utama bisnis Anda dalam satu tampilan.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      User Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Users</span>
                        <span className="font-medium">Jumlah seluruh pengguna terdaftar</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Active Users</span>
                        <span className="font-medium">User dengan aktivitas dalam active window</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">New Users</span>
                        <span className="font-medium">User baru dalam periode filter</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Churn Rate</span>
                        <span className="font-medium">Persentase user yang churned</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-success" />
                      Revenue Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Revenue</span>
                        <span className="font-medium">Akumulasi revenue dari semua transaksi</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ARPU</span>
                        <span className="font-medium">Average Revenue Per User</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ARPPU</span>
                        <span className="font-medium">Average Revenue Per Paying User</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">LTV</span>
                        <span className="font-medium">Estimated Lifetime Value</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <TipBox type="success">
                <strong>Pro Tip:</strong> Gunakan filter global di TopBar untuk melihat metrics 
                pada segmen atau periode tertentu. Filter akan berlaku di semua halaman dashboard.
              </TipBox>
            </section>

            <Separator />

            {/* Cohort Retention */}
            <section id="cohort" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Cohort Retention</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Analisis Cohort</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Cohort analysis membantu Anda memahami bagaimana perilaku pelanggan berubah seiring waktu.
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Cara Membaca Heatmap Retention</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded bg-primary/80 shrink-0" />
                      <div>
                        <span className="font-medium">Warna Gelap (80-100%)</span>
                        <p className="text-muted-foreground">Retention tinggi - cohort ini sangat engaged</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded bg-primary/50 shrink-0" />
                      <div>
                        <span className="font-medium">Warna Sedang (40-80%)</span>
                        <p className="text-muted-foreground">Retention moderat - ada ruang untuk improvement</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded bg-primary/20 shrink-0" />
                      <div>
                        <span className="font-medium">Warna Terang (0-40%)</span>
                        <p className="text-muted-foreground">Retention rendah - perlu investigasi dan aksi</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <h4 className="font-medium">Pengaturan Cohort:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li><strong>Weekly:</strong> Cohort berdasarkan minggu signup</li>
                      <li><strong>Monthly:</strong> Cohort berdasarkan bulan signup</li>
                      <li><strong>Retention Horizon:</strong> Jumlah periode yang ditampilkan</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <TipBox type="info">
                <strong>Insight:</strong> Perhatikan pola diagonal pada heatmap. Jika ada drop signifikan 
                di periode tertentu, itu mungkin mengindikasikan masalah product atau layanan pada waktu tersebut.
              </TipBox>
            </section>

            <Separator />

            {/* Segmentation */}
            <section id="segmentation" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Segmentasi</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Segmentasi Pelanggan</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Kelompokkan pelanggan berdasarkan berbagai dimensi untuk analisis yang lebih mendalam.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Dimensi Segmentasi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 text-sm">
                      <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-chart-1" />
                        <span><strong>Channel:</strong> Sumber akuisisi pelanggan</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-chart-2" />
                        <span><strong>Region:</strong> Wilayah geografis</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-chart-3" />
                        <span><strong>Plan:</strong> Tier subscription</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-chart-4" />
                        <span><strong>Segment:</strong> Kategori custom</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-chart-5" />
                        <span><strong>Platform:</strong> Device/platform akses</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Metrik per Segment</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Jumlah users per segment</li>
                      <li>• Total revenue per segment</li>
                      <li>• Average revenue per segment</li>
                      <li>• Retention rate per segment</li>
                      <li>• Churn rate per segment</li>
                      <li>• Perbandingan antar segment</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </section>

            <Separator />

            {/* Recommendations */}
            <section id="recommendations" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Rekomendasi</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Sistem Rekomendasi</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Dapatkan rekomendasi aksi yang dipersonalisasi untuk setiap pelanggan.
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Tipe Aksi yang Direkomendasikan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Badge className="badge-mint shrink-0">Voucher</Badge>
                        <p className="text-sm text-muted-foreground">
                          Pemberian diskon untuk mendorong pembelian
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <Badge className="badge-lavender shrink-0">Reminder</Badge>
                        <p className="text-sm text-muted-foreground">
                          Notifikasi untuk mengingatkan pelanggan
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Badge className="badge-peach shrink-0">Call CS</Badge>
                        <p className="text-sm text-muted-foreground">
                          Panggilan langsung untuk high-value customers
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <Badge className="badge-success shrink-0">Retargeting</Badge>
                        <p className="text-sm text-muted-foreground">
                          Iklan retargeting untuk win-back
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Memahami Metrik Rekomendasi</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <h4 className="font-medium mb-2">Expected Uplift</h4>
                      <p className="text-muted-foreground">
                        Perkiraan peningkatan probabilitas konversi jika aksi dijalankan
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Expected Revenue</h4>
                      <p className="text-muted-foreground">
                        Estimasi incremental revenue yang akan dihasilkan
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Expected Profit</h4>
                      <p className="text-muted-foreground">
                        Profit setelah dikurangi cost of action
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Confidence</h4>
                      <p className="text-muted-foreground">
                        Tingkat keyakinan dari prediksi (high/medium/low)
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <TipBox type="success">
                <strong>Best Practice:</strong> Prioritaskan aksi dengan expected profit tertinggi dan 
                confidence level high atau medium untuk hasil optimal.
              </TipBox>
            </section>

            <Separator />

            {/* Budget Simulator */}
            <section id="simulator" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Budget Simulator</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Simulasi Budget</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Simulasikan berbagai skenario alokasi budget untuk memaksimalkan ROI.
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Cara Menggunakan Simulator</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <StepCard 
                      number={1} 
                      title="Tetapkan Total Budget"
                      description="Masukkan jumlah budget yang tersedia untuk campaign"
                    />
                    <StepCard 
                      number={2} 
                      title="Pilih Constraint"
                      description="Atur batasan seperti max per action, min ROI, atau target segment"
                    />
                    <StepCard 
                      number={3} 
                      title="Jalankan Simulasi"
                      description="Sistem akan mengoptimalkan alokasi budget berdasarkan expected profit"
                    />
                    <StepCard 
                      number={4} 
                      title="Analisis Hasil"
                      description="Review breakdown per action type dan estimated ROI"
                    />
                  </div>
                </CardContent>
              </Card>

              <TipBox type="info">
                <strong>Tips:</strong> Coba beberapa skenario dengan constraint berbeda untuk menemukan 
                sweet spot antara budget dan expected return.
              </TipBox>
            </section>

            <Separator />

            {/* Dataset Manager */}
            <section id="datasets" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Dataset Manager</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Kelola Dataset</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Simpan, switch, dan kelola multiple versi dataset Anda.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Fitur Dataset
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Simpan snapshot dataset saat ini
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Beri nama deskriptif untuk setiap versi
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Switch antar versi dengan sekali klik
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Hapus versi yang tidak diperlukan
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Download className="h-5 w-5" />
                      Backup & Restore
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Export seluruh data ke file JSON
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Termasuk settings dan preferences
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Import backup ke device lain
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        Restore ke state sebelumnya
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              <TipBox type="warning">
                <strong>Penting:</strong> Selalu backup data Anda sebelum melakukan perubahan besar 
                atau memindahkan ke device baru.
              </TipBox>
            </section>

            <Separator />

            {/* Settings */}
            <section id="settings" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Pengaturan</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Konfigurasi Aplikasi</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Sesuaikan pengaturan sesuai dengan kebutuhan bisnis Anda.
                </p>
              </div>

              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="events">
                  <AccordionTrigger>Event Configuration</AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div>
                      <h4 className="font-medium">Active Event Names</h4>
                      <p className="text-muted-foreground">
                        Event yang dihitung sebagai aktivitas user (misal: purchase, view_item, add_to_cart)
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">Revenue Event Names</h4>
                      <p className="text-muted-foreground">
                        Event yang menghasilkan revenue (biasanya: purchase)
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">Exclude Refund Events</h4>
                      <p className="text-muted-foreground">
                        Opsi untuk mengecualikan event refund dari perhitungan revenue
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="windows">
                  <AccordionTrigger>Window Periods</AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div>
                      <h4 className="font-medium">Active Window (days)</h4>
                      <p className="text-muted-foreground">
                        Periode untuk menentukan apakah user dianggap aktif. Default: 7 hari
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">Churn Window (days)</h4>
                      <p className="text-muted-foreground">
                        Periode tanpa aktivitas untuk menandai user sebagai churned. Default: 30 hari
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">Churn From Today</h4>
                      <p className="text-muted-foreground">
                        Hitung churn dari hari ini atau dari last activity date
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="cohort">
                  <AccordionTrigger>Cohort Settings</AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div>
                      <h4 className="font-medium">Cohort Bucket</h4>
                      <p className="text-muted-foreground">
                        Pengelompokan cohort: Weekly atau Monthly
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">Retention Horizon</h4>
                      <p className="text-muted-foreground">
                        Jumlah periode yang ditampilkan di heatmap retention
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="costs">
                  <AccordionTrigger>Cost Configuration</AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div>
                      <h4 className="font-medium">Default Cost per Action</h4>
                      <p className="text-muted-foreground">
                        Biaya default untuk setiap tipe aksi (voucher, reminder, call CS, retargeting)
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">Default Margin Percent</h4>
                      <p className="text-muted-foreground">
                        Persentase margin untuk perhitungan profit
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">Fallback Uplift Percent</h4>
                      <p className="text-muted-foreground">
                        Persentase uplift default jika tidak ada data historis
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="security">
                  <AccordionTrigger>Security</AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div>
                      <h4 className="font-medium">Passcode Protection</h4>
                      <p className="text-muted-foreground">
                        Aktifkan passcode untuk melindungi akses ke dashboard
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </section>

            <Separator />

            {/* Filters */}
            <section id="filters" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">Filter Global</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Menggunakan Filter</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Filter global memungkinkan Anda melihat data pada segmen atau periode tertentu.
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Jenis Filter yang Tersedia</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          Date Range
                        </h4>
                        <p className="text-muted-foreground">Filter berdasarkan periode waktu</p>
                      </div>
                      <div>
                        <h4 className="font-medium">Granularity</h4>
                        <p className="text-muted-foreground">Harian, Mingguan, atau Bulanan</p>
                      </div>
                      <div>
                        <h4 className="font-medium">Channel</h4>
                        <p className="text-muted-foreground">Filter berdasarkan sumber akuisisi</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium">Region</h4>
                        <p className="text-muted-foreground">Filter berdasarkan wilayah</p>
                      </div>
                      <div>
                        <h4 className="font-medium">Plan</h4>
                        <p className="text-muted-foreground">Filter berdasarkan tier subscription</p>
                      </div>
                      <div>
                        <h4 className="font-medium">Platform</h4>
                        <p className="text-muted-foreground">Filter berdasarkan device/platform</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <TipBox type="info">
                <strong>Catatan:</strong> Filter yang aktif akan ditampilkan sebagai chips di bawah TopBar. 
                Anda bisa menghapus filter satu per satu atau reset semuanya sekaligus.
              </TipBox>
            </section>

            <Separator />

            {/* FAQ */}
            <section id="faq" className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">FAQ</Badge>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground break-words">Pertanyaan Umum</h2>
              </div>

              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="faq-1">
                  <AccordionTrigger>Apakah data saya aman?</AccordionTrigger>
                  <AccordionContent>
                    Ya, semua data Anda tersimpan secara lokal di browser menggunakan IndexedDB. 
                    Tidak ada data yang dikirim ke server eksternal. Anda juga bisa mengaktifkan 
                    passcode untuk perlindungan tambahan.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="faq-2">
                  <AccordionTrigger>Bagaimana jika saya ingin menggunakan di device lain?</AccordionTrigger>
                  <AccordionContent>
                    Gunakan fitur Export Backup di Dataset Manager untuk mengunduh seluruh data Anda 
                    sebagai file JSON. Kemudian Import backup tersebut di device baru.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="faq-3">
                  <AccordionTrigger>Berapa maksimal data yang bisa diupload?</AccordionTrigger>
                  <AccordionContent>
                    Limit tergantung pada kapasitas storage browser Anda (biasanya beberapa GB). 
                    Untuk performa optimal, disarankan maksimal 100.000 users dan 1.000.000 events.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="faq-4">
                  <AccordionTrigger>Bagaimana cara menghitung retention rate?</AccordionTrigger>
                  <AccordionContent>
                    Retention rate dihitung berdasarkan persentase user yang melakukan aktivitas 
                    (sesuai active event names) pada periode tertentu setelah signup. Misalnya, 
                    Week 1 retention adalah persentase user yang aktif di minggu pertama setelah signup.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="faq-5">
                  <AccordionTrigger>Apa itu churn rate dan bagaimana dihitung?</AccordionTrigger>
                  <AccordionContent>
                    Churn rate adalah persentase user yang tidak melakukan aktivitas dalam periode 
                    churn window (default: 30 hari). User dianggap churned jika tidak ada aktivitas 
                    selama periode tersebut.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="faq-6">
                  <AccordionTrigger>Bagaimana rekomendasi aksi ditentukan?</AccordionTrigger>
                  <AccordionContent>
                    Sistem menganalisis behavior pattern setiap user dan mencocokkan dengan historical 
                    data untuk memprediksi aksi yang paling efektif. Faktor yang dipertimbangkan termasuk: 
                    recency, frequency, monetary value, dan segment characteristics.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="faq-7">
                  <AccordionTrigger>Bisa export data ke Excel?</AccordionTrigger>
                  <AccordionContent>
                    Ya, Anda bisa export data ke format CSV yang bisa dibuka di Excel. Gunakan tombol 
                    Export di masing-masing halaman atau gunakan Report Generator untuk laporan lengkap.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="faq-8">
                  <AccordionTrigger>Apakah bisa digunakan offline?</AccordionTrigger>
                  <AccordionContent>
                    Ya, setelah aplikasi dimuat pertama kali, Anda bisa menggunakannya tanpa koneksi 
                    internet. Semua data dan fitur akan tetap berfungsi normal.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </section>

            {/* Footer CTA */}
            <Card className="kpi-card-mint">
              <CardContent className="py-8">
                <div className="text-center space-y-4">
                  <h3 className="text-lg sm:text-xl font-semibold">Siap Memulai?</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Upload data Anda sekarang dan mulai dapatkan insights yang actionable 
                    untuk bisnis Anda.
                  </p>
                  <div className="flex justify-center gap-3">
                    <Button asChild>
                      <a href="/upload" className="gap-2">
                        <Upload className="h-4 w-4" />
                        Upload Data
                      </a>
                    </Button>
                    <Button variant="outline" onClick={handleStartInteractiveTutorial} className="gap-2">
                      <Play className="h-4 w-4" />
                      Tutorial Interaktif
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
