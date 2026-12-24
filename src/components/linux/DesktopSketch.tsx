import type { Distro } from '@/config/linux';
import { cn } from '@/lib/utils';

export type DeskWindow = 'menu' | 'files' | 'browser';

const APPS = Array.from({ length: 8 }, (_, index) => index);

/** The programs, wherever this system keeps them. */
function Launcher({ count = 5, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('flex items-center gap-[4%]', className)}>
      {APPS.slice(0, count).map((app) => (
        <i key={app} className="ui-desk-app" data-app={app} />
      ))}
    </div>
  );
}

function Window({ kind, front }: { kind: 'files' | 'browser'; front: boolean }) {
  return (
    <div className="ui-desk-window" data-kind={kind} data-open={front}>
      <div className="ui-desk-title">
        <i />
        <i />
        <i />
      </div>
      {kind === 'files' ? (
        <div className="grid flex-1 grid-cols-4 content-start gap-[5%] p-[5%]">
          {APPS.map((file) => (
            <i key={file} className="ui-desk-file" />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-[5%] p-[5%]">
          <i className="ui-desk-line w-2/3" data-strong />
          <i className="ui-desk-line w-full" />
          <i className="ui-desk-line w-5/6" />
          <i className="ui-desk-picture" />
        </div>
      )}
    </div>
  );
}

/**
 * A desktop in a few shapes: not a screenshot, but where things are. Decorative;
 * the words beside it say the same. Colours and places: `ui-desk*`, globals.css.
 */
export function DesktopSketch({
  distro,
  open,
  prompt,
  said,
}: {
  distro: Distro;
  open: DeskWindow | null;
  /** What Tlonix asks, and what someone answers. */
  prompt: string;
  said: string;
}) {
  const { id, desk } = distro;
  return (
    <div className="ui-desk" data-distro={id} data-desk={desk} aria-hidden="true">
      <div className="ui-desk-bar">
        {desk === 'bottom' && <i className="ui-desk-start" />}
        {(desk === 'bottom' || desk === 'dock' || desk === 'edge') && (
          <Launcher className={cn(desk !== 'bottom' && 'h-full flex-col')} />
        )}
      </div>
      {desk === 'dock' && <div className="ui-desk-top" />}
      <Window kind="files" front={open === 'files'} />
      <Window kind="browser" front={open === 'browser'} />
      <div className="ui-desk-menu" data-open={open === 'menu'}>
        {APPS.map((app) => (
          <i key={app} className="ui-desk-app" data-app={app} />
        ))}
      </div>
      {desk === 'prompt' && (
        <p className="ui-desk-prompt" data-open={open === 'menu'}>
          <span className="ui-desk-said">{open === 'menu' ? said : prompt}</span>
        </p>
      )}
    </div>
  );
}
