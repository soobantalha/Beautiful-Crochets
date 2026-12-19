export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
}

/**
 * Applies Cloudinary dynamic optimization transforms so images load as WebP/AVIF
 * and are automatically compressed on the fly.
 */
export function optimizeCloudinaryUrl(url: string, width = 1200): string {
  if (!url || !url.includes("res.cloudinary.com")) return url;

  // Insert Cloudinary path-based transforms if not already present
  if (url.includes("/image/upload/") && !url.includes("f_auto")) {
    const optimized = url.replace(
      "/image/upload/",
      `/image/upload/w_${width},q_auto,f_auto/`
    );
    return optimized;
  }

  return url;
}

/**
 * Uploads a single File directly from the browser to Cloudinary using an unsigned preset.
 */
export function uploadToCloudinary(
  file: File,
  options?: {
    folder?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset =
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ||
    "beautiful-crochets-products";

  if (!cloudName) {
    return Promise.reject(
      new Error(
        "Missing NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in .env.local. See README for 3-minute setup."
      )
    );
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", options?.folder || "products");

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && options?.onProgress) {
        const pct = Math.round((event.loaded / event.total) * 100);
        options.onProgress(pct);
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve({
            ...data,
            secure_url: optimizeCloudinaryUrl(data.secure_url),
          });
        } catch {
          reject(new Error("Invalid response from Cloudinary"));
        }
      } else {
        try {
          const err = JSON.parse(xhr.responseText);
          reject(
            new Error(err?.error?.message || `Upload failed (${xhr.status})`)
          );
        } catch {
          reject(new Error(`Cloudinary upload failed (${xhr.status})`));
        }
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error while uploading to Cloudinary"));
    });

    xhr.send(formData);
  });
}
