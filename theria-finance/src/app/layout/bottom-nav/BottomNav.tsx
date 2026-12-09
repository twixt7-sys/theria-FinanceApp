import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router';
import { NAV_GROUPS, navGroupIndexForScreen, pathFor, type Screen } from '../../routes';
import { FloatingActionButton, type FloatingActionButtonProps } from '../../../shared/components/FloatingActionButton';
import { NavHomeButton } from './NavHomeButton';
import { NavPill } from './NavPill';

interface BottomNavProps {
  screen: Screen;
  /** Null on screens where the FAB makes no sense (e.g. chat) — the home
   *  button and pill still render, just without a third slot. */
  fab: FloatingActionButtonProps | null;
}

const HIDE_TRANSITION = { duration: 0.18, ease: 'easeOut' } as const;

/**
 * Home button, pill, and FAB render as one literal group here — not three
 * independently-positioned fixed elements — so they share a single centered
 * row at the bottom of the screen instead of drifting apart across widths.
 * Only the home button and pill fade when the FAB's menu opens; the FAB itself
 * stays put so its expanded actions remain reachable in place.
 */
export const BottomNav: React.FC<BottomNavProps> = ({ screen, fab }) => {
  const navigate = useNavigate();
  const reduceMotion = Boolean(useReducedMotion());

  const [groupIndex, setGroupIndex] = useState(() =>
    Math.max(navGroupIndexForScreen(screen), 0),
  );

  // Arriving on a screen turns the pill to the page that holds it. Flipping
  // pages by hand never navigates, and on Home or a utility screen (no page
  // holds those) the pill stays where the user left it.
  useEffect(() => {
    const index = navGroupIndexForScreen(screen);
    if (index >= 0) setGroupIndex(index);
  }, [screen]);

  const go = (target: Screen) => navigate(pathFor(target));
  const nextPage = () => setGroupIndex((index) => (index + 1) % NAV_GROUPS.length);

  const fabOpen = Boolean(fab?.isOpen);

  return (
    <div className="fixed inset-x-0 bottom-0 z-50">
      {/* Fades page content into the row, then carries that tone all the way
          down to the screen edge so the row reads as sitting on a shelf
          instead of a shadow that stops short and cuts off above it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 inset-x-0 bottom-0 bg-gradient-to-t from-slate-300/55 via-slate-200/55 to-transparent dark:from-black/35 dark:via-black/35 dark:to-transparent"
      />

      <div className="relative flex items-center justify-center gap-1 px-3 pb-nav-row">
        <motion.div
          animate={{
            opacity: fabOpen ? 0 : 1,
            y: fabOpen ? 12 : 0,
            scale: fabOpen ? 0.94 : 1,
          }}
          transition={reduceMotion ? { duration: 0 } : HIDE_TRANSITION}
          style={{ pointerEvents: fabOpen ? 'none' : 'auto' }}
          aria-hidden={fabOpen}
          data-tour="bottom-nav"
          className="flex items-center gap-1"
        >
          <NavHomeButton isActive={screen === 'home'} onClick={() => go('home')} />
          <NavPill
            screen={screen}
            groupIndex={groupIndex}
            onNavigate={go}
            onNextPage={nextPage}
            reduceMotion={reduceMotion}
          />
        </motion.div>

        {fab && <FloatingActionButton {...fab} />}
      </div>
    </div>
  );
};
