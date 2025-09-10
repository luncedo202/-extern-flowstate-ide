import React, { useState, useCallback, useRef } from 'react';
import { 
  searchImages, 
  getTrendingImages, 
  getSearchSuggestions,
  ImageSearchResult 
} from '../services/imageSearch';

export interface ImagePanelProps {
  onImageSelect: (imageUrl: string, alt: string) => void;
  onImageUpload: (file: File) => void;
}

export const ImagePanel: React.FC<ImagePanelProps> = ({
  onImageSelect,
  onImageUpload
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ImageSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<ImageSearchResult[]>([]);
  const [activeTab, setActiveTab] = useState<'search' | 'upload' | 'trending'>('trending');
  const [dragActive, setDragActive] = useState(false);
  const [globalDragActive, setGlobalDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    // Load trending images on mount
    loadTrendingImages();
  }, []);

  const loadTrendingImages = async () => {
    setIsSearching(true);
    try {
      const trending = await getTrendingImages();
      setSearchResults(trending);
    } catch (error) {
      console.error('Error loading trending images:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    try {
      const results = await searchImages(query.trim());
      setSearchResults(results);
      setActiveTab('search');
    } catch (error) {
      console.error('Error searching images:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
      setGlobalDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
      // Only set global drag inactive if we're leaving the entire panel
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setGlobalDragActive(false);
      }
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setGlobalDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // Handle multiple files
      Array.from(e.dataTransfer.files).forEach((file) => {
        if (file.type.startsWith('image/')) {
          handleFileUpload(file);
        }
      });
    }
  }, []);

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload only image files.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const newImage: ImageSearchResult = {
        id: `uploaded-${Date.now()}-${Math.random()}`,
        url: result,
        thumbnail: result,
        title: file.name,
        source: 'uploaded',
        width: 800,
        height: 600,
        alt: file.name.replace(/\.[^/.]+$/, '')
      };
      
      setUploadedImages(prev => [newImage, ...prev]);
      setActiveTab('upload');
      onImageUpload(file);
    };
    
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach((file) => {
        handleFileUpload(file);
      });
    }
  };

  const quickSearchTerms = getSearchSuggestions().slice(0, 8);

  const currentImages = activeTab === 'upload' ? uploadedImages : searchResults;

  return (
    <div 
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      style={{
        height: '100%',
        maxHeight: '100%', // Add this constraint
        backgroundColor: '#f8f9fa',
        color: '#24292f',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid #d1d9e0',
        position: 'relative',
        overflow: 'hidden' // Add this to prevent any overflow
      }}
    >
      {/* Global Drag Overlay */}
      {globalDragActive && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(9, 105, 218, 0.1)',
          border: '3px dashed #0969da',
          borderRadius: '8px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          pointerEvents: 'none'
        }}>
          <div style={{
            fontSize: '48px',
            marginBottom: '16px',
            animation: 'bounce 1s infinite'
          }}>
            📤
          </div>
          <div style={{
            fontSize: '24px',
            fontWeight: '600',
            color: '#0969da',
            marginBottom: '8px'
          }}>
            Drop Images Here
          </div>
          <div style={{
            fontSize: '16px',
            color: '#656d76'
          }}>
            • Drag files from your computer<br/>
            • Or drag online images to the website area<br/>
            Supports multiple images: JPG, PNG, GIF, WebP
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid #d1d9e0',
        backgroundColor: '#ffffff'
      }}>
        <h3 style={{
          margin: '0 0 12px 0',
          fontSize: '16px',
          fontWeight: '600',
          color: '#24292f'
        }}>
          🖼️ Image Library
        </h3>
        
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} style={{ marginBottom: '12px' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for images..."
              style={{
                width: '100%',
                padding: '8px 36px 8px 12px',
                border: '1px solid #d1d9e0',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: '#ffffff',
                color: '#24292f',
                boxSizing: 'border-box'
              }}
            />
            <button
              type="submit"
              disabled={isSearching}
              style={{
                position: 'absolute',
                right: '6px',
                top: '6px',
                padding: '4px 8px',
                border: 'none',
                borderRadius: '4px',
                backgroundColor: isSearching ? '#8c959f' : '#0969da',
                color: 'white',
                cursor: isSearching ? 'not-allowed' : 'pointer',
                fontSize: '12px'
              }}
            >
              {isSearching ? '⏳' : '🔍'}
            </button>
          </div>
        </form>

        {/* Quick Search Terms */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {quickSearchTerms.map((term) => (
            <button
              key={term}
              onClick={() => {
                setSearchQuery(term);
                handleSearch(term);
              }}
              style={{
                padding: '2px 6px',
                fontSize: '11px',
                border: '1px solid #d1d9e0',
                borderRadius: '12px',
                backgroundColor: '#f6f8fa',
                color: '#656d76',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid #d1d9e0',
        backgroundColor: '#ffffff'
      }}>
        {[
          { key: 'trending', label: '🔥 Trending', count: activeTab === 'trending' ? searchResults.length : 0 },
          { key: 'search', label: '🔍 Search', count: activeTab === 'search' ? searchResults.length : 0 },
          { key: 'upload', label: '📁 Uploads', count: uploadedImages.length }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            style={{
              flex: 1,
              padding: '12px 8px',
              border: 'none',
              borderBottom: activeTab === tab.key ? '2px solid #0969da' : '2px solid transparent',
              backgroundColor: activeTab === tab.key ? '#f6f8fa' : 'transparent',
              color: activeTab === tab.key ? '#0969da' : '#656d76',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: activeTab === tab.key ? '600' : '400'
            }}
          >
            {tab.label}
            {tab.count > 0 && (
              <span style={{
                marginLeft: '4px',
                backgroundColor: '#0969da',
                color: 'white',
                borderRadius: '10px',
                padding: '1px 5px',
                fontSize: '10px'
              }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Upload Area */}
      {activeTab === 'upload' && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          style={{
            margin: '12px',
            padding: '30px 20px',
            border: `3px dashed ${dragActive ? '#0969da' : '#d1d9e0'}`,
            borderRadius: '12px',
            backgroundColor: dragActive ? '#f6f8fa' : '#ffffff',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            transform: dragActive ? 'scale(1.02)' : 'scale(1)'
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <div style={{ 
            fontSize: '48px', 
            marginBottom: '16px',
            animation: dragActive ? 'bounce 0.5s ease infinite' : 'none'
          }}>
            {dragActive ? '⬇️' : '📤'}
          </div>
          <div style={{ 
            fontSize: '18px', 
            fontWeight: '600', 
            marginBottom: '8px',
            color: dragActive ? '#0969da' : '#24292f'
          }}>
            {dragActive ? 'Release to upload!' : 'Drag & Drop Images Here'}
          </div>
          <div style={{ 
            fontSize: '14px', 
            color: '#656d76',
            marginBottom: '12px'
          }}>
            Or click to browse files
          </div>
          <div style={{ 
            fontSize: '12px', 
            color: '#8c959f',
            fontStyle: 'italic'
          }}>
            Supports: JPG, PNG, GIF, WebP • Multiple files allowed
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />
        </div>
      )}

      {/* Image Grid */}
      <div style={{
        flex: 1,
        minHeight: 0, // Prevent expansion beyond available space
        overflowY: 'auto',
        padding: '12px'
      }}>
        {isSearching ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '200px',
            color: '#656d76'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔄</div>
              <div>Searching images...</div>
            </div>
          </div>
        ) : currentImages.length === 0 ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '200px',
            color: '#656d76',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                {activeTab === 'upload' ? '📁' : '🖼️'}
              </div>
              <div>
                {activeTab === 'upload' 
                  ? 'No uploaded images yet' 
                  : 'No images found. Try a different search term.'
                }
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Instructions for online images */}
            {activeTab !== 'upload' && currentImages.length > 0 && (
              <div style={{
                padding: '8px 12px',
                backgroundColor: '#f6f8fa',
                border: '1px solid #d1d9e0',
                borderRadius: '6px',
                margin: '12px 12px 8px 12px',
                fontSize: '11px',
                color: '#656d76',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <span style={{ fontSize: '12px' }}>💡</span>
                <span>
                  <strong>Tip:</strong> Drag images to the website area to add them instantly, or click to select
                </span>
              </div>
            )}
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
              gap: '8px',
              padding: '0 12px 12px 12px'
            }}>
            {currentImages.map((image) => (
              <div
                key={image.id}
                draggable={true}
                onClick={() => onImageSelect(image.url, image.alt)}
                onDragStart={(e) => {
                  // Store image data for drag and drop
                  e.dataTransfer.setData('application/json', JSON.stringify({
                    type: 'online-image',
                    imageData: image
                  }));
                  e.dataTransfer.effectAllowed = 'copy';
                  
                  // Create a custom drag image
                  const dragImg = new Image();
                  dragImg.src = image.thumbnail;
                  dragImg.onload = () => {
                    e.dataTransfer.setDragImage(dragImg, 60, 45);
                  };
                }}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  cursor: 'grab',
                  border: '1px solid #d1d9e0',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.02)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.cursor = 'grabbing';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.cursor = 'grab';
                }}
              >
                <div style={{ position: 'relative' }}>
                  <img
                    src={image.thumbnail}
                    alt={image.alt}
                    style={{
                      width: '100%',
                      height: '90px',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                  />
                  {/* Source Badge */}
                  <div style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    backgroundColor: image.source === 'unsplash' ? '#000000' : 
                                   image.source === 'pexels' ? '#05A081' :
                                   image.source === 'pixabay' ? '#02BE6E' :
                                   image.source === 'demo' ? '#6366f1' : '#6b7280',
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '8px',
                    fontWeight: '600',
                    opacity: 0.9
                  }}>
                    {image.source === 'demo' ? 'DEMO' : image.source.toUpperCase()}
                  </div>
                  
                  {/* Drag Indicator */}
                  <div style={{
                    position: 'absolute',
                    top: '4px',
                    left: '4px',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    color: 'white',
                    padding: '2px 4px',
                    borderRadius: '4px',
                    fontSize: '8px',
                    fontWeight: '500',
                    opacity: 0.8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}>
                    ⋮⋮ DRAG
                  </div>
                </div>
                <div style={{
                  padding: '6px',
                  fontSize: '11px',
                  color: '#656d76',
                  lineHeight: '1.2'
                }}>
                  <div style={{
                    fontWeight: '500',
                    color: '#24292f',
                    marginBottom: '2px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {image.title}
                  </div>
                  {image.photographer && (
                    <div style={{
                      fontSize: '9px',
                      color: '#8c959f',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      📸 {image.photographer}
                    </div>
                  )}
                  <div style={{
                    fontSize: '10px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginTop: '2px'
                  }}>
                    {image.width} × {image.height}
                  </div>
                </div>
              </div>
            ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
