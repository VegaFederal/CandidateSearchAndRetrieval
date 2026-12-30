import { ChevronRight } from 'lucide-react';
import { UploadPanel } from '../components/UploadPanel';
import { IncomingFiles } from '../components/IncomingFiles';

export function FileUpload() {
  return (
    <>
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm text-muted">
          Ingestion <ChevronRight size={14} />{' '}
          <span className="font-medium text-vega-red">File Upload</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-[34px]">Resume ingestion</h1>
        <p className="mt-2 text-[15px] text-muted">
          Upload synthetic resumes and view files in the incoming S3 bucket.
        </p>
      </div>
      <UploadPanel />
      <IncomingFiles />
    </>
  );
}
