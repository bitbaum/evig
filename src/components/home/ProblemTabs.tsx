'use client';

import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Two lists of problems, one shown at a time. Both are in the page source. */
export function ProblemTabs({
  label,
  groups,
}: {
  label: string;
  groups: { id: string; title: string; content: ReactNode }[];
}) {
  const [active, setActive] = useState(groups[0]?.id);
  const base = useId();

  return (
    <>
      <div role="group" aria-label={label} className="mt-10 flex gap-7">
        {groups.map((group) => (
          <Button
            key={group.id}
            type="button"
            variant="ghost"
            aria-pressed={active === group.id}
            aria-controls={`${base}-${group.id}`}
            onClick={() => setActive(group.id)}
            className={cn(
              'rounded-none border-b-2 px-0 text-lg font-normal duration-300 hover:bg-transparent',
              active === group.id
                ? 'border-action text-text-primary'
                : 'border-transparent text-text-tertiary hover:text-text-primary',
            )}
          >
            {group.title}
          </Button>
        ))}
      </div>
      {groups.map((group) => (
        <div
          key={group.id}
          id={`${base}-${group.id}`}
          hidden={active !== group.id}
          className="mt-5 border-b border-default"
        >
          {group.content}
        </div>
      ))}
    </>
  );
}
