// NetAegis Junior - Card Component

import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

type CardVariant = 'default' | 'highlighted' | 'danger';

interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  hover?: boolean;
  gradient?: boolean;
  className?: string;
  onClick?: () => void;
  header?: ReactNode;
  footer?: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const variantStyles: Record<CardVariant, string> = {
  default: 'border-white/[0.08] dark:border-white/[0.08]',
  highlighted: 'border-cyan-500/30 shadow-lg shadow-cyan-500/5',
  danger: 'border-red-500/30 shadow-lg shadow-red-500/5',
};

export function Card({
  children,
  variant = 'default',
  hover = true,
  gradient = false,
  className = '',
  onClick,
  header,
  footer,
  padding = 'md',
}: CardProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -2, scale: 1.005 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl
        bg-[var(--glass-bg)] backdrop-blur-xl
        border ${variantStyles[variant]}
        transition-all duration-300
        ${hover ? 'cursor-pointer hover:border-cyan-500/20 hover:shadow-lg hover:shadow-cyan-500/5' : ''}
        ${gradient ? 'before:absolute before:inset-0 before:bg-gradient-to-br before:from-cyan-500/5 before:to-purple-500/5 before:pointer-events-none' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {gradient && (
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      )}
      {header && (
        <div className="px-6 py-4 border-b border-white/[0.06]">
          {header}
        </div>
      )}
      <div className={paddingClasses[padding]}>
        {children}
      </div>
      {footer && (
        <div className="px-6 py-4 border-t border-white/[0.06]">
          {footer}
        </div>
      )}
    </motion.div>
  );
}

export default Card;
