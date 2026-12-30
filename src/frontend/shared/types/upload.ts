export type UploadState =
  | { phase: 'queued' | 'requesting' }
  | { phase: 'uploading'; percent: number }
  | { phase: 'success'; objectKey: string }
  | { phase: 'error'; message: string };

export type UploadItem = { name: string; state: UploadState };
