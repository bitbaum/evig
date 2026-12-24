import { useEffect, useRef, useState, type RefObject } from 'react';

/** Always visible this close to the top, and deaf to the jitter of a trackpad. */
const REVEAL_ABOVE = 120;
const JITTER = 5;

/**
 * Hides a fixed header on the way down and brings it back on the way up.
 * Publishes the space it takes as `--header-offset`, which sticky bars below it
 * use as their `top` (`ui-sticky-subnav`).
 */
export function useHeadroom(ref: RefObject<HTMLElement | null>, keepVisible: boolean) {
  const [atTop, setAtTop] = useState(true);
  const [away, setAway] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const now = window.scrollY;
      const moved = now - last.current;
      last.current = now;
      setAtTop(now <= 10);
      if (now < REVEAL_ABOVE) setAway(false);
      else if (Math.abs(moved) > JITTER) setAway(moved > 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hidden = away && !keepVisible;

  useEffect(() => {
    const root = document.documentElement;
    const publish = () => {
      const bar = ref.current?.querySelector('nav')?.offsetHeight ?? 64;
      root.style.setProperty('--header-offset', hidden ? '0px' : `${bar}px`);
    };
    publish();
    window.addEventListener('resize', publish);
    return () => {
      window.removeEventListener('resize', publish);
      root.style.removeProperty('--header-offset');
    };
  }, [hidden, ref]);

  return { atTop, hidden };
}
