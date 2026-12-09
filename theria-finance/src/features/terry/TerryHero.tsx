import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { useTerry } from '../../core/state/TerryContext';
import { BuddyFace } from '../../shared/components/FinanceBuddy';

interface TerryHeroProps {
  /** Called as the chat opens, so the quick-actions menu doesn't stay up behind it. */
  onOpenChat: () => void;
}

/**
 * Terry, large, while the FAB's quick-actions menu is open. The box below is
 * the biggest stretch of screen the menu leaves free: everything above it on a
 * tall screen, everything beside it on a short (landscape) one. Only Terry
 * himself takes taps, so touching the space around him still closes the menu.
 *
 * Mounted only while the menu is open, with no exit animation — an exit that
 * never completes would leave an invisible button over the page.
 */
export const TerryHero: React.FC<TerryHeroProps> = ({ onOpenChat }) => {
  const { terryVisible, speech } = useTerry();
  const navigate = useNavigate();

  if (!terryVisible) return null;

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-[calc(var(--top-nav-height)+var(--nav-row-top)+env(safe-area-inset-top,0px))] bottom-[calc(var(--nav-row-bottom)+13rem+env(safe-area-inset-bottom,0px))] z-[35] flex items-center justify-center [@media(max-height:32rem)]:bottom-[calc(var(--nav-row-bottom)+5rem+env(safe-area-inset-bottom,0px))] [@media(max-height:32rem)]:right-48">
      <motion.button
        type="button"
        onClick={() => {
          onOpenChat();
          navigate('/chat');
        }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        aria-label="Chat with Terry"
        className="pointer-events-auto flex max-h-full flex-col items-center gap-3"
      >
        <motion.span
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="block h-[min(12rem,28vh)] w-[min(12rem,28vh)] drop-shadow-xl"
        >
          <BuddyFace mood={speech?.mood ?? 'happy'} />
        </motion.span>
        <span className="rounded-full bg-card px-4 py-1.5 text-sm font-semibold text-foreground shadow-lg">
          Chat with Terry
        </span>
      </motion.button>
    </div>
  );
};
