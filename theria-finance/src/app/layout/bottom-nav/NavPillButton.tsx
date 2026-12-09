import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { accentVars, isModuleAccentKey } from '../../../shared/theme/moduleAccents';
import type { NavItem } from '../../routes';

const ACTIVE_SPRING = { type: 'spring', stiffness: 420, damping: 34 } as const;
const LABEL_TRANSITION = { duration: 0.18, ease: 'easeOut' } as const;

interface NavPillButtonProps {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
  reduceMotion: boolean;
}

/**
 * One pill slot. Inactive buttons are icon-only targets. The active button is
 * enclosed in a dark grey capsule — the label (in the module's accent color)
 * centered in it, and the icon inside a circle on the right, filled with the
 * module's accent and matching the page indicator's 36px circle. The capsule is shared (via
 * `layoutId`) with whichever button was previously active, so it glides
 * between destinations instead of popping.
 */
export const NavPillButton: React.FC<NavPillButtonProps> = ({
  item,
  isActive,
  onClick,
  reduceMotion,
}) => {
  const Icon = item.icon;
  // Every NAV_GROUPS entry shares its id with MODULE_ACCENT_KEYS
  // by construction, so this narrows safely without a second lookup table.
  const accentKey = isModuleAccentKey(item.id) ? item.id : 'home';

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      aria-current={isActive ? 'page' : undefined}
      aria-label={item.label}
      title={item.label}
      onClick={onClick}
      style={accentVars(accentKey)}
      className="relative flex h-11 min-w-10 shrink-0 items-center justify-center rounded-full"
    >
      {isActive && (
        <motion.span
          layoutId="nav-active-pill"
          transition={reduceMotion ? { duration: 0 } : ACTIVE_SPRING}
          className="absolute inset-0 rounded-full bg-neutral-800 dark:bg-black/45"
        />
      )}
      {isActive ? (
        <span className="relative z-10 flex min-w-0 items-center justify-center gap-1 pl-2.5 pr-[3px]">
          <AnimatePresence initial={false}>
            <motion.span
              key="label"
              initial={reduceMotion ? false : { opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
              transition={reduceMotion ? { duration: 0 } : LABEL_TRANSITION}
              className="max-w-[4.5rem] overflow-hidden truncate whitespace-nowrap text-center text-xs font-semibold leading-none text-[var(--module-accent)]"
            >
              {item.label}
            </motion.span>
          </AnimatePresence>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full module-accent-solid">
            <Icon size={18} strokeWidth={2.25} />
          </span>
        </span>
      ) : (
        <span className="relative z-10 flex items-center justify-center px-2.5 text-muted-foreground">
          <Icon size={20} strokeWidth={2} className="shrink-0" />
        </span>
      )}
    </button>
  );
};
