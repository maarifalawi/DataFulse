// useOnboarding.ts - hook untuk mengelola state onboarding tutorial

import { useState, useEffect, useCallback } from 'react';

export interface TutorialStep {
  id: string;
  target: string; // CSS selector untuk element yang di-highlight
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  action?: 'click' | 'navigate';
  route?: string;
}

const ONBOARDING_KEY = 'dd_onboarding_completed';

export const tutorialSteps: TutorialStep[] = [
  {
    id: 'welcome',
    target: '[data-tour="sidebar-brand"]',
    title: 'Selamat Datang di Decision Dashboard! 👋',
    description: 'Dashboard ini membantu Anda menganalisis retention, revenue, dan targeting pelanggan. Mari kita mulai tur singkat.',
    position: 'right'
  },
  {
    id: 'data-status',
    target: '[data-tour="data-status"]',
    title: 'Status Data',
    description: 'Di sini Anda bisa melihat jumlah users dan events yang sudah diupload. Status akan berubah menjadi hijau saat data aktif.',
    position: 'right'
  },
  {
    id: 'overview',
    target: '[data-tour="nav-overview"]',
    title: 'Overview Dashboard',
    description: 'Halaman Overview menampilkan ringkasan KPI utama seperti total users, revenue, dan metrik retention.',
    position: 'right'
  },
  {
    id: 'cohort',
    target: '[data-tour="nav-cohort"]',
    title: 'Cohort Retention',
    description: 'Analisis retention berdasarkan cohort untuk memahami pola aktivitas pelanggan dari waktu ke waktu.',
    position: 'right'
  },
  {
    id: 'segmentation',
    target: '[data-tour="nav-segmentation"]',
    title: 'Segmentasi Pelanggan',
    description: 'Kelompokkan pelanggan berdasarkan channel, region, atau behavior untuk analisis lebih mendalam.',
    position: 'right'
  },
  {
    id: 'recommendations',
    target: '[data-tour="nav-recommendations"]',
    title: 'Rekomendasi Aksi',
    description: 'Dapatkan rekomendasi aksi yang dipersonalisasi untuk meningkatkan retention dan revenue.',
    position: 'right'
  },
  {
    id: 'simulator',
    target: '[data-tour="nav-simulator"]',
    title: 'Budget Simulator',
    description: 'Simulasikan berbagai skenario budget untuk memaksimalkan ROI dari campaign Anda.',
    position: 'right'
  },
  {
    id: 'upload',
    target: '[data-tour="nav-upload"]',
    title: 'Upload Data',
    description: 'Upload file CSV users dan events Anda di sini. Sistem akan memvalidasi format dan mapping kolom secara otomatis.',
    position: 'right'
  },
  {
    id: 'datasets',
    target: '[data-tour="nav-datasets"]',
    title: 'Dataset Manager',
    description: 'Kelola versi dataset Anda. Simpan, switch, atau hapus dataset yang tidak diperlukan.',
    position: 'right'
  },
  {
    id: 'settings',
    target: '[data-tour="nav-settings"]',
    title: 'Pengaturan',
    description: 'Konfigurasi aplikasi seperti event names, window period, dan preferensi lainnya.',
    position: 'right'
  },
  {
    id: 'global-filter',
    target: '[data-tour="global-filter"]',
    title: 'Filter Global',
    description: 'Gunakan filter global untuk memfilter data berdasarkan tanggal, channel, region, dan lainnya. Filter berlaku di semua halaman.',
    position: 'bottom'
  }
];

export function useOnboarding() {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);

  // Check jika user sudah selesai onboarding
  useEffect(() => {
    const completed = localStorage.getItem(ONBOARDING_KEY) === 'true';
    setHasCompleted(completed);
  }, []);

  const startTutorial = useCallback(() => {
    setCurrentStep(0);
    setIsActive(true);
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      completeTutorial();
    }
  }, [currentStep]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const goToStep = useCallback((stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < tutorialSteps.length) {
      setCurrentStep(stepIndex);
    }
  }, []);

  const completeTutorial = useCallback(() => {
    setIsActive(false);
    setHasCompleted(true);
    localStorage.setItem(ONBOARDING_KEY, 'true');
  }, []);

  const skipTutorial = useCallback(() => {
    completeTutorial();
  }, [completeTutorial]);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(ONBOARDING_KEY);
    setHasCompleted(false);
  }, []);

  return {
    isActive,
    currentStep,
    totalSteps: tutorialSteps.length,
    currentStepData: tutorialSteps[currentStep],
    hasCompleted,
    startTutorial,
    nextStep,
    prevStep,
    goToStep,
    completeTutorial,
    skipTutorial,
    resetOnboarding
  };
}
