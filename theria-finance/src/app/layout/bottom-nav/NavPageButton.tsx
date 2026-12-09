import React from 'react';
import { motion } from 'motion/react';
import { NAV_GROUPS } from '../../routes';

interface NavPageButtonProps {
  groupIndex: number;
  onClick: () => void;
  reduceMotion: boolean;
}

/**
 * A light grey circle carrying the current page number. Tapping it swaps the
 * pill's three module buttons for the next page's, wrapping back to the first.
 * Grey in both themes, so it reads as a control rather than as a fourth module.
 */
export const NavPageButton: React.FC<NavPageButtonProps> = ({
  groupIndex,
  onClick,
  reduceMotion,
}) => {
  const page = groupIndex + 1;
  const nextGroup = NAV_GROUPS[page % NAV_GROUPS.length];
  const label = `Page ${page} of ${NAV_GROUPS.length}. Show ${nextGroup.label} tabs`;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-300 text-xs font-bold tabular-nums text-neutral-900 shadow-md ring-1 ring-black/10">
        <motion.span
          key={page}
          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        >
          {page}
        </motion.span>
      </span>
    </motion.button>
  );
};
