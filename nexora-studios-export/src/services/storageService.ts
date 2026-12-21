import {
  ALLOWED_UPLOAD_EXTENSIONS,
  MAX_UPLOAD_SIZE_BYTES,
  MAX_UPLOAD_SIZE_MB,
} from '../config/constants';
import { isFirebaseConfigured, storage } from '../config/firebase';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { UploadedAttachment } from '../types';

export function validateUploadFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const extOk = ALLOWED_UPLOAD_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!extOk) {
    return `"${file.name}" has an unsupported file type. Allowed: ${ALLOWED_UPLOAD_EXTENSIONS.join(', ')}`;
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return `"${file.name}" exceeds the ${MAX_UPLOAD_SIZE_MB} MB file size limit.`;
  }
  return null;
}

export async function uploadProjectFile(
  file: File,
  folderPath: string
): Promise<UploadedAttachment> {
  const validationError = validateUploadFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const id = `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (isFirebaseConfigured && storage) {
    const storageRef = ref(storage, `${folderPath}/${id}_${cleanName}`);
    await uploadBytes(storageRef, file, {
      contentType: file.type || 'application/octet-stream',
    });
    const url = await getDownloadURL(storageRef);
    return {
      id,
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      url,
      uploadedAt: new Date().toISOString(),
    };
  }

  // Local preview mode fallback: store a safe object/metadata reference without pretending remote persistence
  const dataUrl =
    file.size <= 512 * 1024
      ? await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => resolve('');
          reader.readAsDataURL(file);
        })
      : '';

  return {
    id,
    name: file.name,
    size: file.size,
    type: file.type || 'application/octet-stream',
    url: dataUrl || `#local-preview-file-${id}`,
    uploadedAt: new Date().toISOString(),
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
