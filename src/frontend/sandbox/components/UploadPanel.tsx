import { Upload } from 'lucide-react';
import { UploadIllustration } from './UploadIllustration';

export function UploadPanel() {
  return (
    <section aria-label="Upload files" className="panel p-4 sm:p-6">
      <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-[#c6ceda] bg-vega-light-gray/30 px-4 py-9 text-center">
        <UploadIllustration />
        <h2 className="text-lg font-semibold tracking-tight">Drag and drop files here</h2>
        <p className="mt-1 text-sm text-muted">or select files from your computer</p>
        <button disabled className="btn-primary mt-5">
          <Upload size={17} />
          Browse files
        </button>
      </div>
    </section>
  );
}
