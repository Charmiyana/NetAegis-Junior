// NetAegis Junior - Loader Component

import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

type LoaderVariant = 'fullpage' | 'inline' | 'small';

interface LoaderProps {
  variant?: LoaderVariant;
  text?: string;
  className?: string;
}

export function Loader({ variant = 'inline', text = 'Analyzing...', className = '' }: LoaderProps) {
  if (variant === 'small') {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
        >
          <Shield size={16} className="text-cyan-400" />
        </motion.div>
        {text && <span className="text-xs text-slate-400">{text}</span>}
      </div>
    );
  }

  if (variant === 'fullpage') {
    return (
      <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy-950/90 backdrop-blur-sm ${className}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          className="relative"
        >
          <Shield size={56} className="text-cyan-400" />
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full border-2 border-cyan-400/30" />
          </motion.div>
        </motion.div>
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="mt-6 text-lg font-medium text-slate-300"
        >
          {text}
        </motion.p>
        <div className="mt-4 flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.3, 1], opacity: [0.3, 1, 0.3] }}
              transition={{
                repeat: Infinity,
                duration: 1,
                delay: i * 0.2,
                ease: 'easeInOut',
              }}
              className="w-2 h-2 rounded-full bg-cyan-400"
            />
          ))}
        </div>
      </div>
    );
  }

  // inline variant
  return (
    <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
        className="relative"
      >
        <Shield size={40} className="text-cyan-400" />
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="w-12 h-12 rounded-full border-2 border-cyan-400/20" />
        </motion.div>
      </motion.div>
      <motion.p
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="mt-4 text-sm font-medium text-slate-400"
      >
        {text}
      </motion.p>
    </div>
  );
}

export default Loader;
