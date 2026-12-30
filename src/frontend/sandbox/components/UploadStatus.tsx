import { CheckCircle, AlertCircle } from 'lucide-react';
import type { UploadItem, UploadState } from '../../shared/types/upload';

function Result({ state }: { state: UploadState }) {
  switch (state.phase) {
    case 'queued':
      return 'Waiting to upload';
    case 'requesting':
      return 'Requesting upload URL…';
    case 'uploading':
      return (
        <>
          <progress
            aria-label="Upload progress"
            className="mt-2 block h-2 w-full accent-vega-red"
            value={state.percent}
            max={100}
          />
          {state.percent === 100
            ? 'Waiting for S3 confirmation…'
            : `Uploading to S3… ${state.percent}%`}
        </>
      );
    case 'success':
      return (
        <>
          <span className="flex items-center gap-2 font-medium text-vega-blue">
            <CheckCircle size={16} />
            Uploaded to S3
          </span>
          <span>
            Object key <code>{state.objectKey}</code>
          </span>
        </>
      );
    case 'error':
      return (
        <span className="flex items-center gap-2 text-vega-crimson">
          <AlertCircle className="shrink-0" size={16} />
          {state.message}
        </span>
      );
  }
}

export function UploadStatus({ items }: { items: UploadItem[] }) {
  return (
    <ul aria-live="polite" className="divide-y divide-line text-sm text-muted">
      {items.map(({ name, state }, index) => (
        <li key={index} className="space-y-1 py-3 wrap-anywhere">
          <p className="font-semibold text-vega-blue">{name}</p>
          <Result state={state} />
        </li>
      ))}
    </ul>
  );
}
