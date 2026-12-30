import { Terminal } from 'lucide-react';
import logo from '../../shared/assets/Logo.png';

export function Header() {
  return (
    <header className="flex h-17 items-center gap-3 bg-vega-blue px-4 text-white sm:gap-5 sm:px-7">
      <img src={logo} alt="Vega Federal" className="w-18 sm:w-24" />
      <span className="border-l border-white/25 pl-3 text-sm font-medium sm:pl-5 sm:text-base">
        CSAR Developer Sandbox
      </span>
      <span className="ml-auto flex items-center gap-2 rounded-md border border-vega-pink/40 bg-vega-pink/10 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-vega-pink">
        <Terminal size={15} />
        DEV
      </span>
    </header>
  );
}
