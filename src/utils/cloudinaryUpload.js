import axiosInstance from '../api/axiosInstance';
import { formatCloudinaryError, needsPdfCompression } from './pdfCompressPresets';

async function getCloudinarySignature(resourceType) {
  const { data } = await axiosInstance.post('/uploads/cloudinary-sign', { resourceType });
  return data.data;
}

async function prepareUploadFile(file, resourceType, onProgress) {
  if (resourceType === 'video' || !needsPdfCompression(file)) {
    return { uploadFile: file, mapProgress: (pct) => pct };
  }
  const { compressPdfForUpload } = await import('./pdfCompress');
  const compressed = await compressPdfForUpload(file, {
    onProgress: (pct) => onProgress?.(Math.round(pct * 0.5)),
  });
  return { uploadFile: compressed, mapProgress: (pct) => 50 + Math.round(pct * 0.5) };
}

function sendCloudinaryXhr(endpoint, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && json.secure_url) {
          resolve({ url: json.secure_url, publicId: json.public_id });
          return;
        }
        reject(new Error(formatCloudinaryError(json.error?.message || 'Cloudinary upload failed')));
      } catch (err) {
        reject(err);
      }
    };
    xhr.onerror = () => reject(new Error('Cloudinary upload network error'));
    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
      };
    }
    xhr.send(formData);
  });
}

export async function uploadFileToCloudinary(file, resourceType = 'image', onProgress) {
  const { uploadFile, mapProgress } = await prepareUploadFile(file, resourceType, onProgress);
  const sign = await getCloudinarySignature(resourceType);
  const formData = new FormData();
  formData.append('file', uploadFile);
  formData.append('api_key', sign.apiKey);
  formData.append('timestamp', String(sign.timestamp));
  formData.append('signature', sign.signature);
  formData.append('folder', sign.folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${sign.cloudName}/${sign.resourceType}/upload`;
  return sendCloudinaryXhr(endpoint, formData, onProgress ? (pct) => onProgress(mapProgress(pct)) : undefined);
}

export async function uploadFilesToCloudinary(files, resourceType = 'image', onProgress) {
  const queue = Array.from(files || []).filter(Boolean);
  const uploaded = [];

  for (let index = 0; index < queue.length; index += 1) {
    const file = queue[index];
    // eslint-disable-next-line no-await-in-loop
    uploaded.push(
      await uploadFileToCloudinary(file, resourceType, (fileProgress) => {
        onProgress?.(Math.round(((index + fileProgress / 100) / Math.max(queue.length, 1)) * 100));
      })
    );
    onProgress?.(Math.round(((index + 1) / Math.max(queue.length, 1)) * 100));
  }

  return uploaded;
}

export async function uploadDailyReportMedia({ photos = [], videos = [], onProgress } = {}) {
  const photoFiles = photos.map((item) => item.file).filter(Boolean);
  const videoFiles = videos.map((item) => item.file).filter(Boolean);
  const total = photoFiles.length + videoFiles.length;
  let completed = 0;
  const bump = () => {
    completed += 1;
    onProgress?.(Math.round((completed / Math.max(total, 1)) * 100));
  };

  const uploadedPhotos = [];
  for (const file of photoFiles) {
    // eslint-disable-next-line no-await-in-loop
    uploadedPhotos.push(await uploadFileToCloudinary(file, 'image'));
    bump();
  }
  const uploadedVideos = [];
  for (const file of videoFiles) {
    // eslint-disable-next-line no-await-in-loop
    uploadedVideos.push(await uploadFileToCloudinary(file, 'video'));
    bump();
  }
  return { photos: uploadedPhotos, videos: uploadedVideos };
}
