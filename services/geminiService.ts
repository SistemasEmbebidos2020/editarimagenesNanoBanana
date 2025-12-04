import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ImageFile } from '../types';

/**
 * Edits an image using the Gemini 2.5 Flash Image model based on a text prompt.
 * @param imageFile The image to edit, containing base64 data and mimeType.
 * @param prompt The text prompt describing the desired edit.
 * @returns A promise that resolves to the base64 encoded string of the edited image.
 * @throws An error if the API call fails or no image is returned.
 */
export const editImage = async (imageFile: ImageFile, prompt: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined. Please ensure it's set in your environment.");
  }

  // Create a new GoogleGenAI instance right before making an API call
  // to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageFile.data,
              mimeType: imageFile.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      // No responseMimeType or responseSchema for image models
    });

    // Iterate through all parts to find the image part
    const imagePart = response.candidates?.[0]?.content?.parts?.find(
      (part) => part.inlineData && part.inlineData.mimeType.startsWith('image/')
    );

    if (imagePart?.inlineData?.data) {
      return imagePart.inlineData.data;
    } else {
      const textPart = response.candidates?.[0]?.content?.parts?.find(
        (part) => part.text
      );
      if (textPart?.text) {
        console.warn('API returned text instead of image:', textPart.text);
        throw new Error(`API did not return an image. Possible reason: ${textPart.text}`);
      }
      throw new Error('API did not return an image or an identifiable error message.');
    }
  } catch (error) {
    console.error('Error editing image with Gemini API:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to edit image: ${error.message}`);
    } else {
        throw new Error('An unknown error occurred during image editing.');
    }
  }
};