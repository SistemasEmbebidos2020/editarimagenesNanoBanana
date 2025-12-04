/**
 * Represents a file with its base64 data and MIME type.
 */
export interface ImageFile {
  data: string; // Base64 encoded string
  mimeType: string; // IANA standard MIME type (e.g., 'image/png', 'image/jpeg')
}

/**
 * Represents the state of an image (original or edited).
 */
export interface ImageState {
  src: string; // Data URL or external URL for display
  data: string; // Base64 encoded data for API calls
  mimeType: string; // MIME type of the image
}