
export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  url: string;
}

/**
 * Upload an image file to Cloudinary
 * @param file - The image file to upload
 * @param folder - Optional folder name in Cloudinary
 * @param transformation - Optional transformation parameters
 * @returns Promise with upload result
 */
export async function uploadToCloudinary(
  file: File,
  folder: string = 'medicine-photos',
  transformation: string[] = []
): Promise<CloudinaryUploadResult> {
  // Use hardcoded credentials for now (replace with proper env vars later)
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'medshare';
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'medshare';

  return new Promise((resolve, reject) => {
    // Convert File to base64 for upload
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64String = reader.result as string;

        console.log('Cloudinary upload attempt:', {
          cloudName,
          uploadPreset,
          folder,
          fileSize: base64String.length,
          hasFile: !!base64String
        });

        // Upload to Cloudinary using upload API
        const formData = new FormData();
        formData.append('file', base64String);
        formData.append('upload_preset', uploadPreset);

        if (folder) {
          formData.append('folder', folder);
        }

        if (transformation.length > 0) {
          formData.append('transformation', JSON.stringify(transformation));
        }

        console.log('Sending request to:', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: 'POST',
            body: formData,
          }
        );

        console.log('Cloudinary response status:', response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Cloudinary error response:', errorText);
          throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const result = await response.json();
        resolve(result);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
