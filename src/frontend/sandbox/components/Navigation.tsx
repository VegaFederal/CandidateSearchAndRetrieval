import { sections } from '../routes';
import type { SandboxPage } from '../types';

export function Navigation({ page }: { page: SandboxPage }) {
  return (
    <nav
      aria-label="Sandbox"
      className="flex gap-2 overflow-x-auto border-b border-line bg-white p-3 md:block md:w-60 md:shrink-0 md:border-r md:border-b-0 md:px-4 md:py-7"
    >
      {sections.map(({ title, items }) => (
        <div key={title} className="flex gap-1 md:block md:space-y-1">
          {title && (
            <h2 className="mt-8 mb-3 hidden px-4 text-[11px] font-bold tracking-[0.13em] text-muted uppercase md:block">
              {title}
            </h2>
          )}
          {items.map(({ label, icon: Icon, path }) => {
            const active = path === page.path;
            return (
              <a
                key={label}
                href={path}
                aria-current={active ? 'page' : undefined}
                className={active ? 'nav-item nav-item-active' : 'nav-item'}
              >
                <Icon size={19} strokeWidth={1.8} />
                {label}
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
