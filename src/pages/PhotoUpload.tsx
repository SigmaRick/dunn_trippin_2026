import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Image as ImageIcon, CheckCircle, AlertCircle, X, Trash2, Eye, Grid } from 'lucide-react';
import { storageAPI } from '../lib/supabase';

interface UploadedImage {
  file: File;
  url: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

const PhotoUpload: React.FC = () => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const navigate = useNavigate();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    // Filter only image files
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length !== files.length) {
      alert('Some files were skipped because they are not images. Please select only image files.');
    }
    
    setSelectedFiles(prev => [...prev, ...imageFiles]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    setSelectedFiles([]);
    setUploadedImages([]);
    setUploadProgress({});
    // Reset file input
    const fileInput = document.getElementById('imageInput') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const uploadImages = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select at least one image.');
      return;
    }

    setUploading(true);
    console.log('🚀 Starting batch upload process for', selectedFiles.length, 'files...');
    
    const newUploadedImages: UploadedImage[] = [];
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const fileKey = `${file.name}-${i}`;
      
      console.log(`📤 Processing file ${i + 1}/${selectedFiles.length}:`, file.name, 'Type:', file.type, 'Size:', file.size);
      
      // Validate file before upload
      if (!file.type.startsWith('image/')) {
        console.error(`❌ Skipping non-image file: ${file.name}`);
        newUploadedImages.push({
          file,
          url: '',
          status: 'error',
          error: 'File is not an image'
        });
        errorCount++;
        continue;
      }
      
      const uploadItem: UploadedImage = {
        file,
        url: '',
        status: 'uploading'
      };
      newUploadedImages.push(uploadItem);
      
      // Update UI to show current upload
      setUploadedImages([...newUploadedImages]);
      
      try {
        console.log(`🚀 Starting upload for: ${file.name}`);
        
        // Update progress
        setUploadProgress(prev => ({ ...prev, [fileKey]: 25 }));
        
        // Generate a unique filename with timestamp and random string
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        const fileExtension = file.name.split('.').pop();
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const uniqueFileName = `upload-${timestamp}-${randomString}-${sanitizedName}`;
        
        console.log(`📁 Uploading "${file.name}" as: ${uniqueFileName}`);
        
        // Update progress to show upload in progress
        setUploadProgress(prev => ({ ...prev, [fileKey]: 50 }));
        
        // Upload the file
        const publicUrl = await storageAPI.uploadImage(file, uniqueFileName);
        
        console.log(`✅ Upload successful for "${file.name}"! URL:`, publicUrl);
        
        // Update progress to 100%
        setUploadProgress(prev => ({ ...prev, [fileKey]: 100 }));

        // Update the upload item with success status
        uploadItem.url = publicUrl;
        uploadItem.status = 'success';
        successCount++;

      } catch (error: any) {
        console.error(`❌ Upload failed for "${file.name}":`, error);
        
        // Update the upload item with error status
        uploadItem.status = 'error';
        uploadItem.error = error.message || 'Upload failed';
        errorCount++;
        
        // Clear progress for failed upload
        setUploadProgress(prev => {
          const newProgress = { ...prev };
          delete newProgress[fileKey];
          return newProgress;
        });
      }
      
      // Update the uploaded images state
      setUploadedImages([...newUploadedImages]);
      
      // Small delay between uploads to prevent overwhelming the server
      if (i < selectedFiles.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }

    setUploading(false);
    setSelectedFiles([]);
    
    // Clear progress
    setUploadProgress({});
    
    // Reset file input
    const fileInput = document.getElementById('imageInput') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
    
    console.log(`📊 Upload batch complete! Success: ${successCount}, Errors: ${errorCount}`);
    
    // Show completion message
    if (successCount > 0) {
      const message = `✅ Successfully uploaded ${successCount} image(s)!${errorCount > 0 ? ` ${errorCount} failed.` : ''}`;
      alert(message);
    } else if (errorCount > 0) {
      alert(`❌ All ${errorCount} uploads failed. Please check the files and try again.`);
    }
  };

  const copyAllUrls = () => {
    const urls = uploadedImages
      .filter(img => img.status === 'success')
      .map(img => img.url)
      .join('\n');
    
    if (urls) {
      navigator.clipboard.writeText(urls);
      alert('All URLs copied to clipboard!');
    } else {
      alert('No successful uploads to copy.');
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('URL copied to clipboard!');
  };

  const removeUploadedImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="flex items-center text-gray-600 hover:text-gray-800 font-medium mr-6"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Dashboard
              </button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">
                Photo Upload
              </h1>
            </div>
            <button
              onClick={() => navigate('/admin/photo-gallery')}
              className="flex items-center bg-purple-500 text-white px-4 py-2 rounded-md hover:bg-purple-600 transition-colors"
            >
              <Grid className="h-4 w-4 mr-2" />
              View Gallery
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-teal-500 to-purple-500 rounded-full mb-4">
              <ImageIcon className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Upload Your Photos</h2>
            <p className="text-gray-600">
              Select multiple image files to upload to your Supabase storage
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {/* File Input */}
            <div className="mb-6">
              <label htmlFor="imageInput" className="block text-sm font-medium text-gray-700 mb-2">
                Choose Image Files (Multiple Selection Supported)
              </label>
              <input
                type="file"
                id="imageInput"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
              />
              <p className="text-xs text-gray-500 mt-1">
                You can select multiple files at once by holding Ctrl (Windows) or Cmd (Mac) while clicking
              </p>
            </div>

            {/* Selected Files Preview */}
            {selectedFiles.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-700">
                    Selected Files ({selectedFiles.length})
                  </h3>
                  <button
                    onClick={clearAllFiles}
                    className="text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Clear All
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-4">
                  {selectedFiles.map((file, index) => (
                    <div key={`${file.name}-${index}`} className="relative bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 truncate flex-1 mr-2">
                          {file.name}
                        </span>
                        <button
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700 flex-shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="aspect-square bg-gray-200 rounded-md overflow-hidden">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Button */}
            <div className="flex gap-4 mb-6">
              <button
                onClick={uploadImages}
                disabled={selectedFiles.length === 0 || uploading}
                className="flex-1 bg-gradient-to-r from-teal-500 to-purple-500 text-white py-3 px-6 rounded-md font-medium hover:from-teal-600 hover:to-purple-600 transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Uploading {selectedFiles.length} files...
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5 mr-2" />
                    Upload {selectedFiles.length > 0 ? `${selectedFiles.length} ` : ''}Images
                  </>
                )}
              </button>
              
              {uploadedImages.length > 0 && (
                <>
                  <button
                    onClick={copyAllUrls}
                    className="bg-gray-500 text-white py-3 px-6 rounded-md font-medium hover:bg-gray-600 transition-colors"
                  >
                    Copy All URLs
                  </button>
                  <button
                    onClick={() => navigate('/admin/photo-gallery')}
                    className="bg-purple-500 text-white py-3 px-6 rounded-md font-medium hover:bg-purple-600 transition-colors flex items-center"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View All Photos
                  </button>
                </>
              )}
            </div>

            {/* Upload Progress */}
            {uploading && Object.keys(uploadProgress).length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-teal-500 mr-2"></div>
                  Upload Progress
                </h3>
                <div className="space-y-3">
                  {Object.entries(uploadProgress).map(([fileKey, progress]) => (
                    <div key={fileKey} className="bg-white p-3 rounded-lg border border-gray-200">
                      <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>{fileKey.split('-')[0]}</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-teal-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Real-time Upload Status */}
            {uploading && (
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500 mr-3"></div>
                  <div>
                    <div className="text-sm font-medium text-blue-800">
                      Uploading files to Supabase storage...
                    </div>
                    <div className="text-xs text-blue-700 mt-1">
                      Please wait while we process your images. Do not close this page.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced Upload Results */}
            {uploadedImages.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-700">
                    Upload Results ({uploadedImages.filter(img => img.status === 'success').length} successful, {uploadedImages.filter(img => img.status === 'error').length} failed)
                  </h3>
                  <button
                    onClick={() => setUploadedImages([])}
                    className="text-gray-500 hover:text-gray-700 text-sm font-medium"
                  >
                    Clear Results
                  </button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-4">
                  {uploadedImages.map((uploadedImage, index) => (
                    <div key={index} className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                      uploadedImage.status === 'success' ? 'bg-green-50 border-green-200' :
                      uploadedImage.status === 'error' ? 'bg-red-50 border-red-200' :
                      'bg-blue-50 border-blue-200'
                    }`}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center flex-1 min-w-0">
                          {uploadedImage.status === 'success' && (
                            <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                          )}
                          {uploadedImage.status === 'error' && (
                            <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
                          )}
                          {uploadedImage.status === 'uploading' && (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500 mr-2 flex-shrink-0"></div>
                          )}
                          <span className="text-sm font-medium text-gray-700 truncate">
                            {uploadedImage.file.name}
                          </span>
                        </div>
                        <button
                          onClick={() => removeUploadedImage(index)}
                          className="text-gray-400 hover:text-gray-600 flex-shrink-0 ml-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      
                      {uploadedImage.status === 'success' && (
                        <div>
                          <div className="aspect-video bg-gray-200 rounded-md overflow-hidden mb-3">
                            <img
                              src={uploadedImage.url}
                              alt={uploadedImage.file.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                console.error('Failed to load uploaded image:', uploadedImage.url);
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                          <div className="bg-white p-2 rounded border text-xs text-gray-700 break-all mb-2 font-mono">
                            {uploadedImage.url}
                          </div>
                          <div className="flex justify-between items-center">
                            <button
                              onClick={() => copyUrl(uploadedImage.url)}
                              className="text-xs text-teal-600 hover:text-teal-700 font-medium bg-teal-50 px-2 py-1 rounded"
                            >
                              📋 Copy URL
                            </button>
                            <a
                              href={uploadedImage.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:text-blue-700 font-medium bg-blue-50 px-2 py-1 rounded"
                            >
                              🔗 Open
                            </a>
                          </div>
                        </div>
                      )}
                      
                      {uploadedImage.status === 'uploading' && (
                        <div className="text-sm text-blue-600 flex items-center">
                          <div className="animate-pulse">Uploading to Supabase...</div>
                        </div>
                      )}
                      
                      {uploadedImage.status === 'error' && (
                        <div className="text-sm text-red-600 bg-white p-2 rounded border border-red-200">
                          <strong>Error:</strong> {uploadedImage.error}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">📋 Upload Instructions</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <ul className="space-y-2 text-sm text-blue-800">
                  <li>• ✅ Select multiple image files at once using Ctrl+click (Windows) or Cmd+click (Mac)</li>
                  <li>• 👀 Preview all selected images before uploading</li>
                  <li>• 🚀 Upload all images with a single click to Supabase storage</li>
                  <li>• 📋 Copy individual URLs or all URLs at once</li>
                  <li>• 🖼️ Supported formats: PNG, JPEG, GIF, WebP, SVG, BMP, TIFF, ICO</li>
                  <li>• 📏 Maximum file size: 50MB per image</li>
                  <li>• 🔄 Files are automatically given unique names to prevent conflicts</li>
                  <li>• 📁 Use the Gallery button to view all uploaded files</li>
                  <li>• ⚡ Files are uploaded to the "uploads" folder in Supabase storage</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoUpload;