import { FolderOpen, HardDrive, RefreshCw } from 'lucide-react';

export function IncomingFiles() {
  return (
    <section className="panel">
      <div className="flex items-center gap-2 border-b border-line p-4 sm:gap-3 sm:px-6">
        <HardDrive className="hidden sm:block" size={20} />
        <h2 className="font-semibold tracking-tight sm:text-lg">Incoming files</h2>
        <button disabled className="btn-secondary ml-auto">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>
      <div className="flex flex-col items-center px-4 py-9 text-center">
        <FolderOpen size={34} strokeWidth={1.5} className="mb-3 text-muted" />
        <h3 className="text-sm font-semibold">Bucket listing is not connected yet</h3>
        <p className="mt-1 text-sm text-muted">Check individual upload results above.</p>
      </div>
    </section>
  );
}
