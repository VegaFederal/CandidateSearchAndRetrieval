import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { uploadFile } from '../../shared/services/uploadService';
import type { UploadItem, UploadState } from '../../shared/types/upload';
import { UploadStatus } from '../components/UploadStatus';
import { UploadPanel } from '../components/UploadPanel';
import { IncomingFiles } from '../components/IncomingFiles';

export function FileUpload() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const busy = items.some(({ state }) => state.phase !== 'success' && state.phase !== 'error');

  async function upload(files: File[]) {
    if (busy || !files.length) return;
    setItems(files.map((file) => ({ name: file.name, state: { phase: 'queued' } })));
    // Request each short-lived URL only when its file is ready to send.
    for (const [index, file] of files.entries()) {
      const update = (state: UploadState) =>
        setItems((previous) =>
          previous.map((item, i) => (i === index ? { ...item, state } : item))
        );
      update({ phase: 'requesting' });
      try {
        const objectKey = await uploadFile(file, (percent) =>
          update({ phase: 'uploading', percent })
        );
        update({ phase: 'success', objectKey });
      } catch (error) {
        update({
          phase: 'error',
          message: error instanceof Error ? error.message : 'Upload failed.',
        });
      }
    }
  }

  return (
    <>
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm text-muted">
          Ingestion <ChevronRight size={14} />{' '}
          <span className="font-medium text-vega-red">File Upload</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-[34px]">Resume ingestion</h1>
        <p className="mt-2 text-[15px] text-muted">Use synthetic resumes only.</p>
      </div>
      <section aria-label="Upload files" className="panel p-4 sm:p-6">
        <UploadPanel busy={busy} onFiles={upload} />
        <UploadStatus items={items} />
      </section>
      <IncomingFiles />
    </>
  );
}
