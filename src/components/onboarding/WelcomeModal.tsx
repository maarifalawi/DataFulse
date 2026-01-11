// WelcomeModal.tsx - modal selamat datang untuk user baru

import { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, LayoutDashboard, TrendingUp, Target, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useOnboardingContext } from '@/contexts/OnboardingContext';

const features = [
  {
    icon: LayoutDashboard,
    title: 'Dashboard KPI',
    description: 'Lihat metrik penting dalam satu tampilan'
  },
  {
    icon: TrendingUp,
    title: 'Analisis Cohort',
    description: 'Pahami pola retention pelanggan'
  },
  {
    icon: Target,
    title: 'Rekomendasi Aksi',
    description: 'Dapatkan insight yang actionable'
  },
  {
    icon: Upload,
    title: 'Import Data',
    description: 'Upload CSV dengan mudah'
  }
];

export function WelcomeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { hasCompleted, startTutorial } = useOnboardingContext();

  useEffect(() => {
    // Tampilkan modal hanya untuk user baru
    const hasSeenWelcome = localStorage.getItem('dd_welcome_seen') === 'true';
    if (!hasSeenWelcome && !hasCompleted) {
      // Delay sedikit untuk UX yang lebih baik
      const timer = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, [hasCompleted]);

  const handleStartTutorial = () => {
    localStorage.setItem('dd_welcome_seen', 'true');
    setIsOpen(false);
    setTimeout(() => startTutorial(), 300);
  };

  const handleSkip = () => {
    localStorage.setItem('dd_welcome_seen', 'true');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-7 w-7 text-primary" />
          </div>
          <DialogTitle className="text-xl">
            Selamat Datang di Decision Dashboard!
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Platform analitik untuk membantu Anda membuat keputusan bisnis berdasarkan data.
          </DialogDescription>
        </DialogHeader>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-3 my-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div 
                key={idx}
                className="flex flex-col items-center text-center p-3 rounded-lg bg-muted/50"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 mb-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <span className="text-xs font-medium text-foreground">
                  {feature.title}
                </span>
                <span className="text-xs text-muted-foreground mt-0.5">
                  {feature.description}
                </span>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <Button onClick={handleStartTutorial} className="w-full gap-2">
            Mulai Tur Dashboard
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            onClick={handleSkip}
            className="w-full text-muted-foreground"
          >
            Lewati, saya sudah familiar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
