import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Grid, List, Download, Trash2, Eye, Copy, Filter, Calendar, Image as ImageIcon, Folder, RefreshCw, Upload, ExternalLink, FolderOpen, File, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface StorageFile {
  name: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata: {
    eTag: string;
    size: number;
    mimetype: string;
    cacheControl: string;
    lastModified: string;
    contentLength: number;
    httpStatusCode: number;
  };
  publicUrl: string;
  fullPath: string;
  isFolder: boolean;
  folderPath: string;
}

const PhotoGalleryPage: React.FC = () => {
  const [allFiles, setAllFiles] = useState<StorageFile[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<StorageFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedFile, setSelectedFile] = useState<StorageFile | null>(null);
  const [showFileModal, setShowFileModal] = useState(false);
  const [currentPath, setCurrentPath] = useState('');
  const [showOnlyImages, setShowOnlyImages] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<string>('');
  const [foldersProcessed, setFoldersProcessed] = useState(0);
  const [totalFoldersFound, setTotalFoldersFound] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    loadAllFiles();
  }, []);

  useEffect(() => {
    filterAndSortFiles();
  }, [allFiles, searchTerm, sortBy, sortOrder, currentPath, showOnlyImages]);

  const loadAllFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      setLoadingProgress('Initializing storage scan...');
      setFoldersProcessed(0);
      setTotalFoldersFound(0);

      const allStorageFiles: StorageFile[] = [];
      const processedPaths = new Set<string>();
      let foldersFound = 0;
      let foldersProcessedCount = 0;
      
      // Recursive function to get all files and folders
      const loadFilesRecursively = async (path: string = '', depth: number = 0) => {
        // Prevent infinite recursion
        if (depth > 10) {
          console.warn(`Maximum depth reached for path: ${path}`);
          return;
        }

        // Prevent processing the same path twice
        if (processedPaths.has(path)) {
          return;
        }
        processedPaths.add(path);

        try {
          setLoadingProgress(`Scanning: ${path || 'root folder'}...`);
          
          const { data: files, error: listError } = await supabase.storage
            .from('images')
            .list(path, {
              limit: 1000,
              offset: 0,
              sortBy: { column: 'name', order: 'asc' }
            });

          if (listError) {
            console.warn(`Error listing files in path "${path}":`, listError);
            return;
          }

          if (!files || files.length === 0) {
            console.log(`No files found in path: ${path}`);
            return;
          }

          console.log(`Found ${files.length} items in path: ${path || 'root'}`);

          // Count folders for progress tracking
          const folders = files.filter(file => !file.metadata);
          foldersFound += folders.length;
          setTotalFoldersFound(foldersFound);

          for (const file of files) {
            const fullPath = path ? `${path}/${file.name}` : file.name;
            
            // Get public URL for all files (even if they're not images)
            const { data: urlData } = supabase.storage
              .from('images')
              .getPublicUrl(fullPath);

            const storageFile: StorageFile = {
              ...file,
              publicUrl: urlData.publicUrl,
              fullPath: fullPath,
              isFolder: !file.metadata, // Folders don't have metadata
              folderPath: path,
              id: fullPath // Use full path as unique ID
            };

            allStorageFiles.push(storageFile);

            // If it's a folder, recursively load its contents
            if (!file.metadata) {
              foldersProcessedCount++;
              setFoldersProcessed(foldersProcessedCount);
              await loadFilesRecursively(fullPath, depth + 1);
            }
          }
        } catch (err) {
          console.warn(`Error loading files from path "${path}":`, err);
          // Continue processing other paths even if one fails
        }
      };

      // Start loading from root
      setLoadingProgress('Starting comprehensive storage scan...');
      await loadFilesRecursively();

      // Also try to load from common folder names that might exist
      const commonFolders = [
        'products', 'uploads', 'gallery', 'photos', 'images', 
        'assets', 'media', 'files', 'documents', 'temp',
        'Dunn Trippin', 'dunn-trippin', 'apparel', 'clothing'
      ];

      setLoadingProgress('Checking for additional folders...');
      for (const folderName of commonFolders) {
        if (!processedPaths.has(folderName)) {
          try {
            const { data: folderCheck } = await supabase.storage
              .from('images')
              .list(folderName, { limit: 1 });
            
            if (folderCheck && folderCheck.length > 0) {
              console.log(`Found additional folder: ${folderName}`);
              await loadFilesRecursively(folderName);
            }
          } catch (err) {
            // Folder doesn't exist, continue
          }
        }
      }

      // Remove duplicates based on fullPath
      const uniqueFiles = allStorageFiles.filter((file, index, self) => 
        index === self.findIndex(f => f.fullPath === file.fullPath)
      );

      console.log(`✅ Storage scan complete! Found ${uniqueFiles.length} total items:`);
      console.log(`   📁 Folders: ${uniqueFiles.filter(f => f.isFolder).length}`);
      console.log(`   📄 Files: ${uniqueFiles.filter(f => !f.isFolder).length}`);
      console.log(`   🖼️ Images: ${uniqueFiles.filter(f => !f.isFolder && isImageFile(f)).length}`);

      setAllFiles(uniqueFiles);
      setLoadingProgress('');

      if (uniqueFiles.length === 0) {
        setError('No files or folders found in storage. Upload some files to get started.');
      }

    } catch (err) {
      console.error('Error loading files:', err);
      setError(`Failed to load files: ${err.message}`);
      setLoadingProgress('');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortFiles = () => {
    let filtered = [...allFiles];

    // Filter by current path (show only files in current directory)
    filtered = filtered.filter(file => file.folderPath === currentPath);

    // Apply image filter if enabled
    if (showOnlyImages) {
      filtered = filtered.filter(file => 
        file.isFolder || 
        file.metadata?.mimetype?.startsWith('image/') || 
        /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff|ico)$/i.test(file.name)
      );
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(file =>
        file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.fullPath.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      // Always show folders first
      if (a.isFolder && !b.isFolder) return -1;
      if (!a.isFolder && b.isFolder) return 1;

      let comparison = 0;

      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
          break;
        case 'size':
          comparison = (a.metadata?.size || 0) - (b.metadata?.size || 0);
          break;
        case 'type':
          const aType = a.isFolder ? 'folder' : (a.metadata?.mimetype || 'unknown');
          const bType = b.isFolder ? 'folder' : (b.metadata?.mimetype || 'unknown');
          comparison = aType.localeCompare(bType);
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredFiles(filtered);
  };

  const handleSelectFile = (fileId: string) => {
    setSelectedFiles(prev =>
      prev.includes(fileId)
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleSelectAll = () => {
    const selectableFiles = filteredFiles.filter(file => !file.isFolder);
    if (selectedFiles.length === selectableFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(selectableFiles.map(file => file.id));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select files to delete.');
      return;
    }

    const filesToDelete = allFiles.filter(file => selectedFiles.includes(file.id) && !file.isFolder);
    
    if (filesToDelete.length === 0) {
      alert('No files selected for deletion (folders cannot be deleted).');
      return;
    }

    if (window.confirm(`Are you sure you want to delete ${filesToDelete.length} selected file(s)? This action cannot be undone.`)) {
      try {
        const filePaths = filesToDelete.map(file => file.fullPath);

        const { error: deleteError } = await supabase.storage
          .from('images')
          .remove(filePaths);

        if (deleteError) {
          throw deleteError;
        }

        setSelectedFiles([]);
        await loadAllFiles();
        alert(`Successfully deleted ${filePaths.length} file(s).`);

      } catch (err) {
        console.error('Error deleting files:', err);
        setError(`Failed to delete files: ${err.message}`);
      }
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('File URL copied to clipboard!');
  };

  const handleDownloadFile = (file: StorageFile) => {
    if (file.isFolder) return;
    
    const link = document.createElement('a');
    link.href = file.publicUrl;
    link.download = file.name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openFileModal = (file: StorageFile) => {
    if (file.isFolder) {
      navigateToFolder(file.fullPath);
      return;
    }
    setSelectedFile(file);
    setShowFileModal(true);
  };

  const navigateToFolder = (folderPath: string) => {
    setCurrentPath(folderPath);
    setSelectedFiles([]);
  };

  const navigateUp = () => {
    const parentPath = currentPath.split('/').slice(0, -1).join('/');
    setCurrentPath(parentPath);
    setSelectedFiles([]);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileIcon = (file: StorageFile) => {
    if (file.isFolder) {
      return <Folder className="h-5 w-5 text-blue-500" />;
    }
    
    const mimetype = file.metadata?.mimetype || '';
    if (mimetype.startsWith('image/')) {
      return <ImageIcon className="h-5 w-5 text-green-500" />;
    }
    
    return <File className="h-5 w-5 text-gray-500" />;
  };

  const isImageFile = (file: StorageFile) => {
    return !file.isFolder && (
      file.metadata?.mimetype?.startsWith('image/') || 
      /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff|ico)$/i.test(file.name)
    );
  };

  const getBreadcrumbs = () => {
    if (!currentPath) return ['Root'];
    return ['Root', ...currentPath.split('/')];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="animate-spin rounded-full h-32 w-32 border-b-4 border-teal-500 mx-auto mb-6"></div>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            🔍 Scanning Storage
          </h3>
          
          <div className="bg-white rounded-lg p-6 shadow-lg border border-gray-200">
            <p className="text-gray-600 mb-4">
              {loadingProgress || 'Searching for all files and folders...'}
            </p>
            
            {totalFoldersFound > 0 && (
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-500 mb-2">
                  <span>Folders processed:</span>
                  <span>{foldersProcessed} / {totalFoldersFound}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-teal-500 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: totalFoldersFound > 0 ? `${(foldersProcessed / totalFoldersFound) * 100}%` : '0%' 
                    }}
                  ></div>
                </div>
              </div>
            )}
            
            <div className="text-sm text-gray-500 space-y-1">
              <div>• Scanning all directories recursively</div>
              <div>• Loading file metadata and URLs</div>
              <div>• Building complete storage index</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalFiles = allFiles.filter(f => !f.isFolder).length;
  const totalFolders = allFiles.filter(f => f.isFolder).length;
  const totalImages = allFiles.filter(f => isImageFile(f)).length;
  const totalSize = allFiles.filter(f => !f.isFolder).reduce((sum, file) => sum + (file.metadata?.size || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/admin/photo-upload')}
                className="flex items-center text-gray-600 hover:text-gray-800 font-medium mr-6"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Upload
              </button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">
                📁 Complete Storage Browser
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                {filteredFiles.length} items in current folder
              </span>
              <button
                onClick={() => navigate('/admin/photo-upload')}
                className="bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600 transition-colors flex items-center"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload More
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
          </div>
        )}

        {/* Success Message */}
        {allFiles.length > 0 && !loading && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-6 flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" />
            Successfully loaded {allFiles.length} items from your Supabase storage!
          </div>
        )}

        {/* Breadcrumbs */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex items-center space-x-2 text-sm">
            <FolderOpen className="h-4 w-4 text-gray-500" />
            <span className="text-gray-500">Location:</span>
            {getBreadcrumbs().map((crumb, index) => (
              <React.Fragment key={index}>
                {index > 0 && <span className="text-gray-400">/</span>}
                <button
                  onClick={() => {
                    if (index === 0) {
                      setCurrentPath('');
                    } else {
                      const path = getBreadcrumbs().slice(1, index + 1).join('/');
                      setCurrentPath(path);
                    }
                  }}
                  className={`hover:text-teal-600 transition-colors ${
                    index === getBreadcrumbs().length - 1 ? 'font-semibold text-teal-600' : 'text-gray-700'
                  }`}
                >
                  {crumb}
                </button>
              </React.Fragment>
            ))}
            {currentPath && (
              <button
                onClick={navigateUp}
                className="ml-4 text-blue-600 hover:text-blue-800 text-sm"
              >
                ← Up
              </button>
            )}
          </div>
        </div>

        {/* Stats and Controls */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalFolders}</div>
              <div className="text-sm text-gray-500">📁 Folders</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{totalFiles}</div>
              <div className="text-sm text-gray-500">📄 Total Files</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{totalImages}</div>
              <div className="text-sm text-gray-500">🖼️ Images</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {formatFileSize(totalSize)}
              </div>
              <div className="text-sm text-gray-500">💾 Total Size</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{selectedFiles.length}</div>
              <div className="text-sm text-gray-500">✅ Selected</div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search files and folders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 w-full sm:w-64"
                />
              </div>

              {/* Show Only Images Toggle */}
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showOnlyImages}
                  onChange={(e) => setShowOnlyImages(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500 mr-2"
                />
                <span className="text-sm text-gray-700">🖼️ Images only</span>
              </label>

              {/* Sort By */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'date' | 'size' | 'type')}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="name">📝 Sort by Name</option>
                <option value="date">📅 Sort by Date</option>
                <option value="size">📏 Sort by Size</option>
                <option value="type">🏷️ Sort by Type</option>
              </select>

              {/* Sort Order */}
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="asc">⬆️ Ascending</option>
                <option value="desc">⬇️ Descending</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid' ? 'bg-white shadow text-teal-600' : 'text-gray-600 hover:text-teal-600'
                  }`}
                  title="Grid View"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list' ? 'bg-white shadow text-teal-600' : 'text-gray-600 hover:text-teal-600'
                  }`}
                  title="List View"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={loadAllFiles}
                className="flex items-center bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
                title="Refresh and rescan all storage"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>

              {selectedFiles.length > 0 && (
                <button
                  onClick={handleDeleteSelected}
                  className="flex items-center bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete ({selectedFiles.length})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Files Display */}
        {filteredFiles.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-lg shadow-lg p-12">
              <Folder className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">
                {allFiles.length === 0 ? '📂 No files found in storage' : '📁 No files in this folder'}
              </h3>
              <p className="text-gray-500 mb-6">
                {allFiles.length === 0 
                  ? 'Upload some files to get started with your storage browser.'
                  : searchTerm ? 'Try adjusting your search terms or filters.' : 'This folder is empty.'}
              </p>
              <button
                onClick={() => navigate('/admin/photo-upload')}
                className="bg-gradient-to-r from-teal-500 to-purple-500 text-white px-6 py-3 rounded-md hover:from-teal-600 hover:to-purple-600 transition-all duration-200"
              >
                📤 Upload Files
              </button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <div className="bg-white rounded-lg shadow-lg p-6">
            {/* Select All Checkbox */}
            <div className="flex items-center justify-between mb-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedFiles.length === filteredFiles.filter(f => !f.isFolder).length && filteredFiles.filter(f => !f.isFolder).length > 0}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="ml-2 text-sm text-gray-700">
                  ✅ Select All Files ({filteredFiles.filter(f => !f.isFolder).length} files)
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className={`relative group bg-gray-50 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                    selectedFiles.includes(file.id)
                      ? 'border-teal-500 ring-2 ring-teal-200'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {/* Selection Checkbox (only for files) */}
                  {!file.isFolder && (
                    <div className="absolute top-2 left-2 z-10">
                      <input
                        type="checkbox"
                        checked={selectedFiles.includes(file.id)}
                        onChange={() => handleSelectFile(file.id)}
                        className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500 bg-white"
                      />
                    </div>
                  )}

                  {/* File/Folder Content */}
                  <div className="aspect-square overflow-hidden cursor-pointer" onClick={() => openFileModal(file)}>
                    {file.isFolder ? (
                      <div className="w-full h-full flex items-center justify-center bg-blue-50">
                        <div className="text-center">
                          <Folder className="h-16 w-16 text-blue-500 mx-auto mb-2" />
                          <span className="text-xs text-blue-600 font-medium">📁 Folder</span>
                        </div>
                      </div>
                    ) : isImageFile(file) ? (
                      <img
                        src={file.publicUrl}
                        alt={file.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <div className="text-center">
                          <File className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                          <span className="text-xs text-gray-500 font-medium">📄 File</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* File Info */}
                  <div className="p-3">
                    <div className="flex items-center mb-2">
                      {getFileIcon(file)}
                      <h3 className="text-sm font-medium text-gray-900 truncate ml-2" title={file.name}>
                        {file.name}
                      </h3>
                    </div>
                    {!file.isFolder && (
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{formatFileSize(file.metadata?.size || 0)}</span>
                        <span>{formatDate(file.created_at)}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons (only for files) */}
                  {!file.isFolder && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openFileModal(file);
                        }}
                        className="p-1 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-70 transition-colors"
                        title="View File"
                      >
                        <Eye className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyUrl(file.publicUrl);
                        }}
                        className="p-1 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-70 transition-colors"
                        title="Copy URL"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadFile(file);
                        }}
                        className="p-1 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-70 transition-colors"
                        title="Download"
                      >
                        <Download className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <input
                        type="checkbox"
                        checked={selectedFiles.length === filteredFiles.filter(f => !f.isFolder).length && filteredFiles.filter(f => !f.isFolder).length > 0}
                        onChange={handleSelectAll}
                        className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      📝 Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      🏷️ Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      📏 Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      📅 Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ⚡ Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredFiles.map((file) => (
                    <tr key={file.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {file.isFolder ? (
                          <div className="w-4 h-4"></div>
                        ) : (
                          <input
                            type="checkbox"
                            checked={selectedFiles.includes(file.id)}
                            onChange={() => handleSelectFile(file.id)}
                            className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                          />
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {file.isFolder ? (
                            <Folder className="h-5 w-5 text-blue-500 mr-3" />
                          ) : isImageFile(file) ? (
                            <img
                              src={file.publicUrl}
                              alt={file.name}
                              className="h-10 w-10 rounded-md object-cover mr-3"
                            />
                          ) : (
                            <File className="h-5 w-5 text-gray-500 mr-3" />
                          )}
                          <div>
                            <button
                              onClick={() => openFileModal(file)}
                              className="text-sm font-medium text-gray-900 hover:text-teal-600 transition-colors text-left"
                            >
                              {file.name}
                            </button>
                            <div className="text-xs text-gray-500">
                              📂 {file.fullPath}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {file.isFolder ? (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            📁 Folder
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                            {file.metadata?.mimetype?.split('/')[1]?.toUpperCase() || '📄 File'}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {file.isFolder ? '—' : formatFileSize(file.metadata?.size || 0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(file.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {file.isFolder ? (
                            <button
                              onClick={() => navigateToFolder(file.fullPath)}
                              className="text-blue-600 hover:text-blue-900"
                              title="📂 Open Folder"
                            >
                              <FolderOpen className="h-4 w-4" />
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => openFileModal(file)}
                                className="text-blue-600 hover:text-blue-900"
                                title="👁️ View File"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleCopyUrl(file.publicUrl)}
                                className="text-green-600 hover:text-green-900"
                                title="📋 Copy URL"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDownloadFile(file)}
                                className="text-purple-600 hover:text-purple-900"
                                title="💾 Download"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                              <a
                                href={file.publicUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 hover:text-indigo-900"
                                title="🔗 Open in New Tab"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* File Modal */}
      {showFileModal && selectedFile && !selectedFile.isFolder && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                📄 {selectedFile.name}
              </h3>
              <button
                onClick={() => setShowFileModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <div className="p-4">
              <div className="mb-4">
                {isImageFile(selectedFile) ? (
                  <img
                    src={selectedFile.publicUrl}
                    alt={selectedFile.name}
                    className="max-w-full max-h-[60vh] mx-auto rounded-lg"
                  />
                ) : (
                  <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
                    <div className="text-center">
                      <File className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">📄 File preview not available</p>
                      <p className="text-sm text-gray-500 mt-2">
                        {selectedFile.metadata?.mimetype || 'Unknown file type'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>📝 File Name:</strong> {selectedFile.name}
                </div>
                <div>
                  <strong>📏 Size:</strong> {formatFileSize(selectedFile.metadata?.size || 0)}
                </div>
                <div>
                  <strong>🏷️ Type:</strong> {selectedFile.metadata?.mimetype || 'Unknown'}
                </div>
                <div>
                  <strong>📅 Created:</strong> {formatDate(selectedFile.created_at)}
                </div>
                <div className="col-span-2">
                  <strong>📂 Full Path:</strong> {selectedFile.fullPath}
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🔗 Public URL:
                </label>
                <div className="flex">
                  <input
                    type="text"
                    value={selectedFile.publicUrl}
                    readOnly
                    className="flex-1 border border-gray-300 rounded-l-md px-3 py-2 bg-gray-50 text-sm"
                  />
                  <button
                    onClick={() => handleCopyUrl(selectedFile.publicUrl)}
                    className="bg-teal-500 text-white px-4 py-2 rounded-r-md hover:bg-teal-600 transition-colors"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => handleDownloadFile(selectedFile)}
                  className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex items-center"
                >
                  <Download className="h-4 w-4 mr-2" />
                  💾 Download
                </button>
                <a
                  href={selectedFile.publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-purple-500 text-white px-4 py-2 rounded-md hover:bg-purple-600 transition-colors flex items-center"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  🔗 Open in New Tab
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoGalleryPage;