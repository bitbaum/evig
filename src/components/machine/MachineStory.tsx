'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MACHINE_FRAMES, machineFrame } from '@/config/machine';
import { useMachineFrames } from './useMachineFrames';

export interface MachineChapter {
  id: string;
  from: number;
  to: number;
  title: string;
  body: string;
  children?: ReactNode;
}

/**
 * A used laptop that opens while you scroll, gets its new parts and comes back
 * to life. The scroll position is the only clock: stop and it stops, go back
 * and it closes again.
 *
 * Without scripts, or for someone who asked for less motion, it is a picture
 * and a list (`ui-machine` in globals.css).
 */
export function MachineStory({ chapters }: { chapters: MachineChapter[] }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const show = useMachineFrames(canvas);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let frame = 0;
    let shown = -1;
    const wanted = () => {
      const box = section.current?.getBoundingClientRect();
      if (!box) return 0;
      return Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
    };
    const step = () => {
      frame = 0;
      const target = wanted();
      // Ease towards the scroll position, so a mouse wheel does not stutter.
      shown = shown < 0 ? target : shown + (target - shown) * 0.22;
      if (Math.abs(target - shown) < 0.0008) shown = target;
      show(shown);
      bar.current?.style.setProperty('scale', `${shown} 1`);
      const index = chapters.findIndex(({ from, to }) => shown >= from && shown < to);
      setCurrent(index);
      if (shown !== target) frame = requestAnimationFrame(step);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [chapters, show]);

  return (
    <section ref={section} className="dark ui-machine">
      <div className="ui-machine-stage">
        <Image
          src={machineFrame(MACHINE_FRAMES - 1, true)}
          alt=""
          width={1440}
          height={900}
          className="ui-machine-still"
        />
        <canvas ref={canvas} className="ui-machine-canvas" aria-hidden="true" />
        <div className="ui-public-column ui-machine-words">
          {chapters.map((chapter, index) => (
            <div
              key={chapter.id}
              className="ui-machine-chapter"
              data-current={index === current}
              // Tabbing to a link inside brings its moment with it.
              onFocus={() => {
                if (index === current || !section.current) return;
                const { offsetTop, offsetHeight } = section.current;
                const middle = (chapter.from + Math.min(1, chapter.to)) / 2;
                window.scrollTo({
                  top: offsetTop + middle * (offsetHeight - window.innerHeight),
                });
              }}
            >
              <h2 className="ui-public-display-lg">{chapter.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-text-secondary sm:mt-6">
                {chapter.body}
              </p>
              {chapter.children}
            </div>
          ))}
        </div>
        <span ref={bar} className="ui-machine-bar" aria-hidden="true" />
      </div>
    </section>
  );
}
