// LoadingSkeleton.tsx - skeleton loader dengan shimmer effect yang smooth

import { cn } from '@/lib/utils';
import { motion, type Variants, type Easing } from 'framer-motion';

interface LoadingSkeletonProps {
  variant?: 'card' | 'chart' | 'table' | 'text' | 'kpi' | 'profile' | 'timeline' | 'cohort';
  count?: number;
  className?: string;
}

interface ShimmerProps {
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}

const easeOut: Easing = [0.25, 0.1, 0.25, 1];

// Enhanced Shimmer animation component with staggered delay
function Shimmer({ className, style, delay = 0 }: ShimmerProps) {
  return (
    <motion.div 
      className={cn(
        'relative overflow-hidden bg-muted/60 rounded-md',
        'before:absolute before:inset-0',
        'before:-translate-x-full',
        'before:animate-shimmer',
        'before:bg-gradient-to-r before:from-transparent before:via-white/30 before:to-transparent',
        className
      )}
      style={style}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: delay * 0.08, ease: easeOut }}
    />
  );
}

// Stagger container for smooth group animations
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.3, ease: easeOut }
  },
};

export function LoadingSkeleton({ variant = 'card', count = 1, className }: LoadingSkeletonProps) {
  const items = Array.from({ length: count }, (_, i) => i);

  // Special cohort variant for CohortRetention page
  if (variant === 'cohort') {
    return (
      <motion.div 
        className={cn('space-y-4 sm:space-y-6', className)}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* KPI Cards Grid */}
        <motion.div 
          className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-2 lg:grid-cols-4"
          variants={itemVariants}
        >
          {[0, 1, 2, 3].map((i) => (
            <motion.div 
              key={i} 
              className="kpi-card p-3 sm:p-4"
              variants={itemVariants}
            >
              <Shimmer className="h-3 w-16 sm:w-20" delay={i} />
              <Shimmer className="mt-2 h-6 sm:h-8 w-12 sm:w-16" delay={i + 0.5} />
            </motion.div>
          ))}
        </motion.div>

        {/* Controls */}
        <motion.div className="flex items-center gap-3" variants={itemVariants}>
          <Shimmer className="h-8 w-24" delay={4} />
          <Shimmer className="h-8 w-20" delay={4.5} />
        </motion.div>

        {/* Chart Section */}
        <motion.div className="dashboard-section" variants={itemVariants}>
          <Shimmer className="h-5 w-48 mb-4" delay={5} />
          <div className="relative">
            <Shimmer className="h-48 sm:h-64 w-full rounded-lg" delay={5.5} />
            <div className="absolute bottom-4 left-4 right-4 flex justify-between">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Shimmer key={i} className="h-2 w-6 sm:w-8" delay={6 + i * 0.1} />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Table Section */}
        <motion.div className="dashboard-section" variants={itemVariants}>
          <Shimmer className="h-5 w-36 mb-4" delay={7} />
          <div className="space-y-2">
            <div className="flex gap-2">
              <Shimmer className="h-8 w-20" delay={7.5} />
              <Shimmer className="h-8 w-16" delay={7.6} />
              {[0, 1, 2, 3].map((i) => (
                <Shimmer key={i} className="h-8 w-12" delay={7.7 + i * 0.1} />
              ))}
            </div>
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="flex gap-2" style={{ opacity: 1 - row * 0.15 }}>
                <Shimmer className="h-10 w-20" delay={8 + row * 0.15} />
                <Shimmer className="h-10 w-16" delay={8.1 + row * 0.15} />
                {[0, 1, 2, 3].map((col) => (
                  <Shimmer key={col} className="h-10 w-12" delay={8.2 + row * 0.15 + col * 0.05} />
                ))}
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  if (variant === 'kpi') {
    return (
      <motion.div 
        className={cn('grid gap-2 sm:gap-3 md:gap-4 grid-cols-2 lg:grid-cols-4', className)}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {items.map((i) => (
          <motion.div key={i} className="kpi-card p-3 sm:p-4" variants={itemVariants}>
            <Shimmer className="h-3 sm:h-4 w-16 sm:w-24" delay={i} />
            <Shimmer className="mt-2 sm:mt-3 h-6 sm:h-8 w-14 sm:w-20" delay={i + 0.3} />
            <Shimmer className="mt-1.5 sm:mt-2 h-2.5 sm:h-3 w-20 sm:w-32" delay={i + 0.6} />
          </motion.div>
        ))}
      </motion.div>
    );
  }

  if (variant === 'chart') {
    return (
      <motion.div 
        className={cn('dashboard-section', className)}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={itemVariants}>
          <Shimmer className="h-4 sm:h-5 w-24 sm:w-32 mb-3 sm:mb-4" />
        </motion.div>
        <motion.div className="relative" variants={itemVariants}>
          <Shimmer className="h-40 sm:h-52 md:h-64 w-full rounded-lg" delay={1} />
          <div className="absolute bottom-2 left-2 right-2 flex justify-between">
            {[1, 2, 3, 4, 5].map(i => <Shimmer key={i} className="h-2 w-8" delay={1.5 + i * 0.1} />)}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  if (variant === 'table') {
    return (
      <motion.div 
        className={cn('dashboard-section', className)}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={itemVariants}>
          <Shimmer className="h-4 sm:h-5 w-24 sm:w-32 mb-3 sm:mb-4" />
        </motion.div>
        <div className="space-y-2 sm:space-y-3">
          <motion.div className="flex gap-2 sm:gap-4" variants={itemVariants}>
            <Shimmer className="h-8 sm:h-10 flex-1" delay={1} />
          </motion.div>
          {items.map((i) => (
            <motion.div key={i} className="flex gap-2 sm:gap-4" variants={itemVariants}>
              <Shimmer className="h-10 sm:h-12 flex-1" style={{ opacity: 1 - (i * 0.1) }} delay={1.5 + i * 0.15} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (variant === 'text') {
    return (
      <motion.div 
        className={cn('space-y-2', className)}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {items.map((i) => (
          <motion.div key={i} variants={itemVariants}>
            <Shimmer 
              className="h-3 sm:h-4" 
              style={{ width: `${60 + (i % 4) * 10}%` }} 
              delay={i * 0.15}
            />
          </motion.div>
        ))}
      </motion.div>
    );
  }

  if (variant === 'profile') {
    return (
      <motion.div 
        className={cn('dashboard-section', className)}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div className="flex items-start gap-3 sm:gap-4" variants={itemVariants}>
          <Shimmer className="h-12 w-12 sm:h-16 sm:w-16 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Shimmer className="h-5 sm:h-6 w-32 sm:w-48" delay={0.3} />
            <Shimmer className="h-3 sm:h-4 w-24 sm:w-36" delay={0.5} />
            <div className="flex gap-2 mt-2">
              <Shimmer className="h-5 sm:h-6 w-16 sm:w-20 rounded-full" delay={0.7} />
              <Shimmer className="h-5 sm:h-6 w-14 sm:w-16 rounded-full" delay={0.9} />
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  if (variant === 'timeline') {
    return (
      <motion.div 
        className={cn('dashboard-section space-y-2 sm:space-y-3', className)}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={itemVariants}>
          <Shimmer className="h-4 sm:h-5 w-28 sm:w-36 mb-3 sm:mb-4" />
        </motion.div>
        {items.map((i) => (
          <motion.div key={i} className="flex items-center gap-2 sm:gap-4 p-2 sm:p-3" variants={itemVariants}>
            <Shimmer className="h-3 sm:h-4 w-20 sm:w-28 flex-shrink-0" delay={i * 0.2} />
            <Shimmer className="h-5 sm:h-6 w-16 sm:w-24 rounded-full" delay={i * 0.2 + 0.1} />
            <Shimmer className="h-3 sm:h-4 w-12 sm:w-20" delay={i * 0.2 + 0.2} />
          </motion.div>
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div 
      className={cn('space-y-3 sm:space-y-4', className)}
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {items.map((i) => (
        <motion.div key={i} className="kpi-card p-3 sm:p-4" variants={itemVariants}>
          <Shimmer className="h-3 sm:h-4 w-full" delay={i * 0.2} />
          <Shimmer className="mt-2 h-3 sm:h-4 w-3/4" delay={i * 0.2 + 0.1} />
        </motion.div>
      ))}
    </motion.div>
  );
}
