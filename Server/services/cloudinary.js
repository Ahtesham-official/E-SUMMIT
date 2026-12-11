import fetch from 'node-fetch';
import { v2 as cloudinary } from 'cloudinary';

export class InvalidStudentDocumentError extends Error {}

function invalidDocument(message) {
  throw new InvalidStudentDocumentError(message);
}

function getCloudinary() {
  cloudinary.config({ secure: true });
  const config = cloudinary.config();
  if (!config.cloud_name || !config.api_key || !config.api_secret) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_URL in Server/.env.');
  }
  return cloudinary;
}

function parseStudentDocument(dataUri) {
  if (typeof dataUri !== 'string') {
    invalidDocument('Student ID document is required.');
  }

  const match = /^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUri);
  if (!match) {
    invalidDocument('Upload a valid JPG, PNG, WebP, or PDF student document.');
  }

  const [, mimeType, encoded] = match;
  const buffer = Buffer.from(encoded, 'base64');
  if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
    invalidDocument('Student document must be smaller than 8MB.');
  }

  const validSignature =
    (mimeType === 'image/jpeg' && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) ||
    (mimeType === 'image/png' && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (mimeType === 'image/webp' && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') ||
    (mimeType === 'application/pdf' && buffer.toString('ascii', 0, 5) === '%PDF-');

  if (!validSignature) {
    invalidDocument('The uploaded file does not match its declared document type.');
  }

  return {
    mimeType,
    resourceType: mimeType === 'application/pdf' ? 'raw' : 'image',
  };
}

export async function uploadVerificationDocument(dataUri, verificationId) {
  const { mimeType, resourceType } = parseStudentDocument(dataUri);
  const cloud = getCloudinary();
  const result = await cloud.uploader.upload(dataUri, {
    folder: 'esummit/student-verifications',
    public_id: verificationId,
    resource_type: resourceType,
    type: 'authenticated',
    overwrite: false,
    unique_filename: false,
    use_filename: false,
  });

  if (!result.public_id || !result.format || !result.resource_type) {
    throw new Error('Cloudinary returned incomplete upload metadata.');
  }

  return {
    publicId: result.public_id,
    resourceType: result.resource_type,
    format: result.format,
    mimeType,
  };
}

export function getVerificationDocumentUrl(record, expiresInSeconds = 600) {
  const cloud = getCloudinary();
  if (!record.idCardPublicId || !record.idCardResourceType || !record.idCardFormat) {
    throw new Error('Verification document is missing Cloudinary metadata.');
  }

  return cloud.utils.private_download_url(record.idCardPublicId, record.idCardFormat, {
    resource_type: record.idCardResourceType,
    type: 'authenticated',
    expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds,
    attachment: false,
  });
}

export async function downloadVerificationDocument(record) {
  if (!record.idCardMimeType) {
    throw new Error('Verification document is missing its content type.');
  }
  const response = await fetch(getVerificationDocumentUrl(record, 300));
  if (!response.ok) {
    throw new Error(`Cloudinary document download failed with status ${response.status}.`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
    throw new Error('Downloaded verification document has an invalid size.');
  }

  return `data:${record.idCardMimeType};base64,${buffer.toString('base64')}`;
}

export async function deleteVerificationDocument(record) {
  const publicId = record?.idCardPublicId || record?.publicId;
  const resourceType = record?.idCardResourceType || record?.resourceType;
  if (!publicId || !resourceType) return;

  const cloud = getCloudinary();
  await cloud.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: 'authenticated',
    invalidate: true,
  });
}
