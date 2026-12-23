'use client';

import { useId, useState, type ReactNode } from 'react';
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
          <button
            key={group.id}
            type="button"
            aria-pressed={active === group.id}
            aria-controls={`${base}-${group.id}`}
            onClick={() => setActive(group.id)}
            className={cn(
              'min-h-touch border-b-2 text-lg transition-colors duration-300',
              active === group.id
                ? 'border-action text-text-primary'
                : 'border-transparent text-text-tertiary hover:text-text-primary',
            )}
          >
            {group.title}
          </button>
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
