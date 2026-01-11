// OnboardingTutorial.tsx - komponen overlay tutorial interaktif

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Sparkles, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useOnboardingContext } from '@/contexts/OnboardingContext';
import { tutorialSteps, TutorialStep } from '@/hooks/useOnboarding';

interface TooltipPosition {
  top: number;
  left: number;
  arrowPosition: 'top' | 'bottom' | 'left' | 'right';
}

function TutorialTooltip({ 
  step, 
  position, 
  onNext, 
  onPrev, 
  onSkip,
  currentIndex,
  totalSteps,
  isFirstStep,
  isLastStep
}: { 
  step: TutorialStep;
  position: TooltipPosition;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  currentIndex: number;
  totalSteps: number;
  isFirstStep: boolean;
  isLastStep: boolean;
}) {
  const arrowClasses = {
    top: 'before:absolute before:-top-2 before:left-1/2 before:-translate-x-1/2 before:border-8 before:border-transparent before:border-b-card',
    bottom: 'before:absolute before:-bottom-2 before:left-1/2 before:-translate-x-1/2 before:border-8 before:border-transparent before:border-t-card',
    left: 'before:absolute before:top-1/2 before:-left-2 before:-translate-y-1/2 before:border-8 before:border-transparent before:border-r-card',
    right: 'before:absolute before:top-1/2 before:-right-2 before:-translate-y-1/2 before:border-8 before:border-transparent before:border-l-card'
  };

  return (
    <div 
      className={cn(
        "fixed z-[10001] w-80 bg-card border border-border rounded-xl shadow-lg p-4 animate-in fade-in-0 zoom-in-95 duration-200",
        arrowClasses[position.arrowPosition]
      )}
      style={{ 
        top: position.top,
        left: position.left,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
            {currentIndex + 1}
          </div>
          <span className="text-xs text-muted-foreground">
            dari {totalSteps}
          </span>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 text-muted-foreground hover:text-foreground" 
          onClick={onSkip}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
        {step.description}
      </p>

      {/* Progress dots */}
      <div className="flex justify-center gap-1.5 mb-4">
        {tutorialSteps.map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "h-1.5 rounded-full transition-all duration-200",
              idx === currentIndex 
                ? "w-4 bg-primary" 
                : idx < currentIndex 
                  ? "w-1.5 bg-primary/50" 
                  : "w-1.5 bg-muted"
            )}
          />
        ))}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={onPrev}
          disabled={isFirstStep}
          className="text-muted-foreground"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Kembali
        </Button>

        <Button
          size="sm"
          onClick={onNext}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {isLastStep ? (
            <>
              Selesai
              <Sparkles className="h-4 w-4 ml-1" />
            </>
          ) : (
            <>
              Lanjut
              <ChevronRight className="h-4 w-4 ml-1" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function SpotlightOverlay({ targetRect }: { targetRect: DOMRect | null }) {
  if (!targetRect) return null;

  const padding = 8;
  
  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      <svg className="w-full h-full">
        <defs>
          <mask id="spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            <rect
              x={targetRect.left - padding}
              y={targetRect.top - padding}
              width={targetRect.width + padding * 2}
              height={targetRect.height + padding * 2}
              rx="8"
              fill="black"
            />
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.6)"
          mask="url(#spotlight-mask)"
        />
      </svg>
      {/* Highlight border */}
      <div
        className="absolute rounded-lg ring-2 ring-primary ring-offset-2 ring-offset-transparent animate-pulse"
        style={{
          top: targetRect.top - padding,
          left: targetRect.left - padding,
          width: targetRect.width + padding * 2,
          height: targetRect.height + padding * 2,
        }}
      />
    </div>
  );
}

export function OnboardingTutorial() {
  const {
    isActive,
    currentStep,
    totalSteps,
    currentStepData,
    nextStep,
    prevStep,
    skipTutorial
  } = useOnboardingContext();

  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    arrowPosition: 'left'
  });

  useEffect(() => {
    if (!isActive || !currentStepData) return;

    const updatePosition = () => {
      const target = document.querySelector(currentStepData.target);
      if (!target) {
        // Fallback: posisi di tengah layar jika element tidak ditemukan
        setTargetRect(null);
        setTooltipPosition({
          top: window.innerHeight / 2 - 100,
          left: window.innerWidth / 2 - 160,
          arrowPosition: 'top'
        });
        return;
      }

      const rect = target.getBoundingClientRect();
      setTargetRect(rect);

      const tooltipWidth = 320;
      const tooltipHeight = 250;
      const gap = 16;

      let top = 0;
      let left = 0;
      let arrowPosition: 'top' | 'bottom' | 'left' | 'right' = 'left';

      switch (currentStepData.position) {
        case 'right':
          top = rect.top + (rect.height / 2) - (tooltipHeight / 2);
          left = rect.right + gap;
          arrowPosition = 'left';
          break;
        case 'left':
          top = rect.top + (rect.height / 2) - (tooltipHeight / 2);
          left = rect.left - tooltipWidth - gap;
          arrowPosition = 'right';
          break;
        case 'bottom':
          top = rect.bottom + gap;
          left = rect.left + (rect.width / 2) - (tooltipWidth / 2);
          arrowPosition = 'top';
          break;
        case 'top':
          top = rect.top - tooltipHeight - gap;
          left = rect.left + (rect.width / 2) - (tooltipWidth / 2);
          arrowPosition = 'bottom';
          break;
      }

      // Boundary checks
      if (left < 16) left = 16;
      if (left + tooltipWidth > window.innerWidth - 16) {
        left = window.innerWidth - tooltipWidth - 16;
      }
      if (top < 16) top = 16;
      if (top + tooltipHeight > window.innerHeight - 16) {
        top = window.innerHeight - tooltipHeight - 16;
      }

      setTooltipPosition({ top, left, arrowPosition });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [isActive, currentStep, currentStepData]);

  if (!isActive) return null;

  return createPortal(
    <>
      {/* Backdrop dengan spotlight */}
      <div 
        className="fixed inset-0 z-[9998] bg-transparent"
        onClick={skipTutorial}
      />
      <SpotlightOverlay targetRect={targetRect} />
      
      {/* Tooltip */}
      <TutorialTooltip
        step={currentStepData}
        position={tooltipPosition}
        onNext={nextStep}
        onPrev={prevStep}
        onSkip={skipTutorial}
        currentIndex={currentStep}
        totalSteps={totalSteps}
        isFirstStep={currentStep === 0}
        isLastStep={currentStep === totalSteps - 1}
      />
    </>,
    document.body
  );
}

// Komponen untuk trigger tutorial
export function OnboardingTrigger() {
  const { hasCompleted, startTutorial, resetOnboarding } = useOnboardingContext();

  if (!hasCompleted) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={startTutorial}
        className="gap-2 text-primary border-primary/30 hover:bg-primary/10"
      >
        <Sparkles className="h-4 w-4" />
        Mulai Tutorial
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        resetOnboarding();
        setTimeout(() => startTutorial(), 100);
      }}
      className="gap-2 text-muted-foreground hover:text-foreground"
    >
      <RotateCcw className="h-4 w-4" />
      Ulangi Tutorial
    </Button>
  );
}
