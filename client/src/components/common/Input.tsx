// NetAegis Junior - Input Component

import { type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';

interface BaseInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: ReactNode;
  className?: string;
}

interface TextInputProps extends BaseInputProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  as?: 'input';
}

interface TextareaInputProps extends BaseInputProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  as: 'textarea';
  rows?: number;
}

type InputProps = TextInputProps | TextareaInputProps;

export function Input(props: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const { label, error, helperText, icon, className = '', as = 'input', ...rest } = props;
  const isTextarea = as === 'textarea';
  const isPassword = !isTextarea && (rest as TextInputProps).type === 'password';

  const baseClasses = `
    w-full bg-navy-800/50 border rounded-xl text-white placeholder-slate-500
    transition-all duration-200 outline-none
    ${icon ? 'pl-11' : 'pl-4'}
    ${isPassword ? 'pr-11' : 'pr-4'}
    ${error ? 'border-red-500/50 focus:border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-white/10 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20'}
    ${isTextarea ? 'py-3 min-h-[100px] resize-none' : 'py-3 h-12'}
    ${className}
  `;

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isFocused ? 'text-cyan-400' : 'text-slate-500'}`}>
            {icon}
          </div>
        )}

        {isTextarea ? (
          <textarea
            className={baseClasses}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            className={baseClasses}
            type={isPassword && showPassword ? 'text' : (rest as TextInputProps).type}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          />
        )}

        {isPassword && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </motion.button>
        )}

        {/* Focus ring animation */}
        <motion.div
          animate={isFocused ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            boxShadow: error
              ? '0 0 0 2px rgba(239, 68, 68, 0.1)'
              : '0 0 0 2px rgba(0, 212, 255, 0.1)',
          }}
        />
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-red-400 mt-1"
        >
          {error}
        </motion.p>
      )}

      {helperText && !error && (
        <p className="text-xs text-slate-500 mt-1">{helperText}</p>
      )}
    </div>
  );
}

export default Input;
