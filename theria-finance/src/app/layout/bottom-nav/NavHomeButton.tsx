import React from 'react';
import { motion } from 'motion/react';
import { Home } from '@/shared/icons';
import { accentVars } from '../../../shared/theme/moduleAccents';
import { cn } from '../../../shared/components/ui/utils';

interface NavHomeButtonProps {
  isActive: boolean;
  onClick: () => void;
}

/**
 * The row's leftmost circle, the same size as the FAB at the other end (a 48px
 * circle in a 56px slot). It reads as a toggle: filled with the app accent
 * while on Home, a quiet floating surface everywhere else.
 */
export const NavHomeButton: React.FC<NavHomeButtonProps> = ({ isActive, onClick }) => (
  <div className="flex h-14 w-14 shrink-0 items-center justify-center">
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      aria-label="Home"
      aria-current={isActive ? 'page' : undefined}
      title="Home"
      style={accentVars('home')}
      className={cn(
        'flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-colors',
        isActive ? 'module-accent-solid' : 'bg-card/90 text-muted-foreground backdrop-blur-md',
      )}
    >
      <Home size={24} strokeWidth={isActive ? 2.5 : 2} />
    </motion.button>
  </div>
);
