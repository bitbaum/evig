export interface StepItem {
  id: string;
  title: string;
  body: string;
}

/** How something goes, in order: three or four short steps side by side. */
export function StepList({ items }: { items: StepItem[] }) {
  return (
    <ol className="mt-12 grid gap-10 sm:mt-16 sm:auto-cols-fr sm:grid-cols-2 lg:grid-flow-col lg:grid-cols-none">
      {items.map(({ id, title, body }, index) => (
        <li key={id} className="border-t border-strong pt-5">
          <span className="text-sm tabular-nums text-text-tertiary">{index + 1}</span>
          <h3 className="ui-public-card-title mt-3">{title}</h3>
          <p className="ui-public-card-body">{body}</p>
        </li>
      ))}
    </ol>
  );
}
