import { API_URL } from './api';

export async function uploadFile(
  file: File,
  onProgress: (percent: number) => void
): Promise<string> {
  const response = await fetch(`${API_URL}/uploads`, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
  }).catch(() => {
    throw new Error('Could not reach the upload service. Check your connection and try again.');
  });
  if (!response.ok) {
    throw new Error(`Could not request an upload URL (HTTP ${response.status}).`);
  }

  const ticket = await response.json().catch(() => null);
  if (
    typeof ticket?.uploadUrl !== 'string' ||
    !ticket.uploadUrl.startsWith('https://') ||
    typeof ticket.objectKey !== 'string' ||
    !ticket.objectKey
  ) {
    throw new Error('The upload service returned an invalid response.');
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = ({ lengthComputable, loaded, total }) => {
      if (lengthComputable && total > 0) onProgress(Math.floor((100 * loaded) / total));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(ticket.objectKey);
      else reject(new Error(`S3 rejected the upload (HTTP ${xhr.status}).`));
    };
    xhr.onerror = () =>
      reject(
        new Error('Could not confirm the upload. Check your connection and S3 CORS settings.')
      );
    xhr.ontimeout = () => reject(new Error('Timed out waiting for S3 confirmation.'));
    xhr.onabort = () => reject(new Error('Upload canceled.'));
    xhr.open('PUT', ticket.uploadUrl);
    xhr.timeout = 300000;
    onProgress(0);
    xhr.send(file);
  });
}
