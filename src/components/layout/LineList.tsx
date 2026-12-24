import { Link } from '@/i18n/navigation';

export interface LineItem {
  id: string;
  title: string;
  body: string;
  link?: { href: string; label: string };
}

/**
 * A list read line by line: what it is on the left, what it means on the
 * right, and at most one way on. Used wherever a page names a handful of
 * things, instead of a grid of icon cards.
 */
export function LineList({ items, className }: { items: LineItem[]; className?: string }) {
  return (
    <ul className={className}>
      {items.map(({ id, title, body, link }) => (
        <li
          key={id}
          className="grid gap-2 border-t border-subtle py-6 last:border-b md:grid-cols-[1fr_1.4fr] md:gap-10 md:py-8"
        >
          <h3 className="font-display text-2xl tracking-tight text-text-primary">{title}</h3>
          <div>
            <p className="text-lg leading-relaxed text-text-secondary">{body}</p>
            {link && (
              <Link href={link.href} className="ui-public-link mt-3">
                {link.label}
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
