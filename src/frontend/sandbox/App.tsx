import { useSyncExternalStore } from 'react';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { currentPage } from './routes';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export default function App() {
  const page = useSyncExternalStore(subscribe, currentPage);
  const Page = page.component;
  return (
    <div className="flex min-h-dvh flex-col">
      <title>{page.label + ' | CSAR Developer Sandbox'}</title>
      <Header />
      <div className="flex flex-1 flex-col md:flex-row">
        <Navigation page={page} />
        <main
          aria-label={page.label}
          className="mx-auto w-full max-w-[1160px] space-y-6 px-4 py-7 sm:px-8 lg:px-14 lg:py-10"
        >
          {Page && <Page />}
        </main>
      </div>
    </div>
  );
}
