import React, { useState, useCallback, useRef } from 'react';
import { fileToBase64, base64ToDataUrl } from './utils/imageUtils';
import { editImage } from './services/geminiService';
import LoadingSpinner from './components/LoadingSpinner';
import { ImageFile, ImageState } from './types';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageState | null>(null);
  const [editedImage, setEditedImage] = useState<ImageState | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setEditedImage(null); // Clear previous edited image
    const file = event.target.files?.[0];
    if (file) {
      try {
        const { data, mimeType } = await fileToBase64(file);
        const src = base64ToDataUrl(data, mimeType);
        setOriginalImage({ src, data, mimeType });
        setPrompt(''); // Clear prompt when new image is uploaded
      } catch (e) {
        setError('Failed to load image. Please try again.');
        console.error('File to base64 conversion failed:', e);
      }
    } else {
      setOriginalImage(null);
    }
  }, []);

  const handleEditImage = useCallback(async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please upload an image and enter a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null); // Clear edited image while loading

    try {
      const editedBase64 = await editImage(
        { data: originalImage.data, mimeType: originalImage.mimeType },
        prompt
      );
      const editedSrc = base64ToDataUrl(editedBase64, originalImage.mimeType);
      setEditedImage({ src: editedSrc, data: editedBase64, mimeType: originalImage.mimeType });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred during image editing.');
      console.error('Image editing failed:', e);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt]);

  const handleClear = useCallback(() => {
    setOriginalImage(null);
    setEditedImage(null);
    setPrompt('');
    setError(null);
    setIsLoading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Clear the file input
    }
  }, []);

  return (
    <div className="flex flex-col flex-grow items-center justify-start min-h-screen p-4 md:p-8 bg-gray-100">
      {/* Header */}
      <header className="w-full max-w-4xl text-center py-4">
        <h1 className="text-3xl font-extrabold text-gray-800 mb-2">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            Nano Banana Image Editor
          </span>
        </h1>
        <p className="text-gray-600 text-lg">
          Transform your images with AI-powered text prompts.
        </p>
      </header>

      {/* Main Content Area */}
      <main className="flex flex-col flex-grow w-full max-w-4xl rounded-lg shadow-xl bg-white p-4 md:p-6 mt-4 relative">
        {/* Input/Controls Sticky Section (top) */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 pb-4 mb-4 -mx-4 md:-mx-6 px-4 md:px-6">
          {/* File Upload */}
          <div className="mb-4">
            <label
              htmlFor="image-upload"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Upload an image to start:
            </label>
            <input
              ref={fileInputRef}
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100 cursor-pointer"
            />
          </div>

          {/* Prompt Input */}
          {originalImage && (
            <div className="mb-4">
              <label
                htmlFor="edit-prompt"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Describe your desired edit:
              </label>
              <textarea
                id="edit-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., 'Add a retro filter', 'Remove the person in the background', 'Make it look like a painting'"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-base"
                disabled={isLoading}
              ></textarea>
            </div>
          )}

          {/* Action Buttons */}
          {originalImage && (
            <div className="flex justify-end space-x-2">
              <button
                onClick={handleClear}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition duration-150 ease-in-out"
                disabled={isLoading}
              >
                Clear All
              </button>
              <button
                onClick={handleEditImage}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 ease-in-out"
                disabled={isLoading || !prompt.trim()}
              >
                {isLoading ? 'Editing...' : 'Edit Image'}
              </button>
            </div>
          )}
        </div>

        {/* Loading and Error Display */}
        {isLoading && <LoadingSpinner />}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <strong className="font-bold">Error! </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {/* Image Display Area */}
        <div className="flex-grow flex flex-col md:flex-row gap-6 mt-4">
          {/* Original Image */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Original Image</h2>
            <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden flex items-center justify-center p-2 min-h-[200px] h-full max-h-[500px]">
              {originalImage ? (
                <img
                  src={originalImage.src}
                  alt="Original"
                  className="max-w-full max-h-full object-contain rounded-md"
                />
              ) : (
                <div className="text-gray-400 text-center">
                  <p className="mb-2">No image uploaded yet.</p>
                  <img
                    src="https://picsum.photos/400/300"
                    alt="Placeholder"
                    className="mx-auto rounded-md shadow-sm"
                  />
                  <p className="mt-2 text-sm">Upload an image to see it here.</p>
                </div>
              )}
            </div>
          </div>

          {/* Edited Image */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Edited Image</h2>
            <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden flex items-center justify-center p-2 min-h-[200px] h-full max-h-[500px]">
              {editedImage ? (
                <img
                  src={editedImage.src}
                  alt="Edited"
                  className="max-w-full max-h-full object-contain rounded-md"
                />
              ) : (
                <div className="text-gray-400 text-center p-4">
                  {originalImage ? (
                    isLoading ? (
                      <p>Generating edit...</p>
                    ) : (
                      <p>Enter a prompt and click "Edit Image" to see the result.</p>
                    )
                  ) : (
                    <p>Edited image will appear here after upload and editing.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;