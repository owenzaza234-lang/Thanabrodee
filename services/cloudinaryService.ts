// Cloudinary Credentials
const CLOUD_NAME = 'dcaznpmle';
const API_KEY = '446227398538436';
const API_SECRET = 'nHdNj_mhxv-PApdlCEmnzPP8PWY';

async function sha1(str: string) {
  const enc = new TextEncoder();
  const hash = await crypto.subtle.digest('SHA-1', enc.encode(str));
  return Array.from(new Uint8Array(hash))
    .map(v => v.toString(16).padStart(2, '0'))
    .join('');
}

export const uploadImageToCloudinary = async (file: File): Promise<string> => {
  const timestamp = Math.round((new Date()).getTime() / 1000).toString();
  
  // Generate Signature: sha1(params + api_secret)
  // Params must be alphabetical: timestamp=...
  const paramsToSign = `timestamp=${timestamp}`;
  const stringToSign = `${paramsToSign}${API_SECRET}`;
  const signature = await sha1(stringToSign);

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', API_KEY);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Upload failed');
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw error;
  }
};