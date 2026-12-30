import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { UploadIllustration } from './UploadIllustration';

type Props = { busy: boolean; onFiles: (files: File[]) => void };

export function UploadPanel({ busy, onFiles }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = busy ? 'none' : 'copy';
        setDragging(!busy);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!busy) onFiles(Array.from(event.dataTransfer.files));
      }}
      className={`flex flex-col items-center rounded-xl border-2 border-dashed px-4 py-9 text-center ${dragging ? 'border-vega-red bg-vega-pink/10' : 'border-[#c6ceda] bg-vega-light-gray/30'}`}
    >
      <UploadIllustration />
      <h2 className="text-lg font-semibold tracking-tight">Drag and drop files here</h2>
      <p className="mt-1 text-sm text-muted">Selected files upload immediately.</p>
      <input
        hidden
        type="file"
        multiple
        ref={input}
        disabled={busy}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          onFiles(files);
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="btn-primary mt-5"
      >
        <Upload size={17} />
        {busy ? 'Uploading…' : 'Browse files'}
      </button>
    </div>
  );
}
