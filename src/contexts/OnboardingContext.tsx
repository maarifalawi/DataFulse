// OnboardingContext.tsx - context untuk share state onboarding ke seluruh app

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { tutorialSteps, TutorialStep } from '@/hooks/useOnboarding';

const ONBOARDING_KEY = 'dd_onboarding_completed';

interface OnboardingContextType {
  isActive: boolean;
  currentStep: number;
  totalSteps: number;
  currentStepData: TutorialStep;
  hasCompleted: boolean;
  startTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (stepIndex: number) => void;
  completeTutorial: () => void;
  skipTutorial: () => void;
  resetOnboarding: () => void;
}

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);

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
      setIsActive(false);
      setHasCompleted(true);
      localStorage.setItem(ONBOARDING_KEY, 'true');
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

  return (
    <OnboardingContext.Provider value={{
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
    }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboardingContext() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboardingContext harus dipake di dalam OnboardingProvider');
  }
  return context;
}
