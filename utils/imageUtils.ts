/**
 * Converts a File object (e.g., from an input type="file") into a base64 encoded string
 * and returns its MIME type.
 * @param file The File object to convert.
 * @returns A promise that resolves to an object containing the base64 data and mimeType.
 */
export const fileToBase64 = (file: File): Promise<{data: string; mimeType: string}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // The result is a data URL (e.g., "data:image/png;base64,...")
      const dataUrl = reader.result as string;
      // Extract base64 part and mimeType
      const parts = dataUrl.split(';');
      const mimeType = parts[0].split(':')[1];
      const base64Data = parts[1].split(',')[1];
      resolve({data: base64Data, mimeType});
    };
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Converts a base64 encoded string and its MIME type into a data URL.
 * @param base64 The base64 encoded string.
 * @param mimeType The MIME type of the image (e.g., 'image/png').
 * @returns The data URL string.
 */
export const base64ToDataUrl = (base64: string, mimeType: string): string => {
  return `data:${mimeType};base64,${base64}`;
};