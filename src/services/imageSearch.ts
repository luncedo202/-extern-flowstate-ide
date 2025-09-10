export interface ImageSearchResult {
  id: string;
  url: string;
  thumbnail: string;
  title: string;
  source: 'unsplash' | 'pexels' | 'pixabay' | 'demo' | 'uploaded';
  width: number;
  height: number;
  alt: string;
  photographer?: string;
  photographerUrl?: string;
}

export interface ImageSearchResponse {
  images: ImageSearchResult[];
  total: number;
  hasMore: boolean;
}

// Unsplash API
const searchUnsplash = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  try {
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=20&client_id=${import.meta.env.VITE_UNSPLASH_ACCESS_KEY || 'demo'}`
    );
    
    if (!response.ok) throw new Error('Unsplash API failed');
    
    const data = await response.json();
    return data.results.map((photo: any): ImageSearchResult => ({
      id: `unsplash-${photo.id}`,
      url: photo.urls.regular,
      thumbnail: photo.urls.thumb,
      title: photo.alt_description || `Photo by ${photo.user.name}`,
      source: 'unsplash',
      width: photo.width,
      height: photo.height,
      alt: photo.alt_description || query,
      photographer: photo.user.name
    }));
  } catch (error) {
    console.warn('Unsplash API failed:', error);
    return [];
  }
};

// Pexels API
const searchPexels = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  try {
    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&page=${page}&per_page=20`,
      {
        headers: {
          'Authorization': import.meta.env.VITE_PEXELS_API_KEY || 'demo'
        }
      }
    );
    
    if (!response.ok) throw new Error('Pexels API failed');
    
    const data = await response.json();
    return data.photos.map((photo: any): ImageSearchResult => ({
      id: `pexels-${photo.id}`,
      url: photo.src.large,
      thumbnail: photo.src.medium,
      title: photo.alt || `Photo by ${photo.photographer}`,
      source: 'pexels',
      width: photo.width,
      height: photo.height,
      alt: photo.alt || query,
      photographer: photo.photographer
    }));
  } catch (error) {
    console.warn('Pexels API failed:', error);
    return [];
  }
};

// Pixabay API
const searchPixabay = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  try {
    const response = await fetch(
      `https://pixabay.com/api/?key=${import.meta.env.VITE_PIXABAY_API_KEY || 'demo'}&q=${encodeURIComponent(query)}&image_type=photo&category=all&min_width=640&page=${page}&per_page=20&safesearch=true`
    );
    
    if (!response.ok) throw new Error('Pixabay API failed');
    
    const data = await response.json();
    return data.hits.map((photo: any): ImageSearchResult => ({
      id: `pixabay-${photo.id}`,
      url: photo.webformatURL,
      thumbnail: photo.previewURL,
      title: photo.tags,
      source: 'pixabay',
      width: photo.imageWidth,
      height: photo.imageHeight,
      alt: photo.tags,
      photographer: photo.user
    }));
  } catch (error) {
    console.warn('Pixabay API failed:', error);
    return [];
  }
};

// Fallback demo images
const generateDemoImages = (query: string, count: number = 20): ImageSearchResult[] => {
  const categories = ['business', 'technology', 'nature', 'people', 'abstract', 'city', 'food', 'travel'];
  const category = categories.find(cat => query.toLowerCase().includes(cat)) || 'nature';
  
  return Array.from({ length: count }, (_, index) => ({
    id: `demo-${query}-${index}`,
    url: `https://picsum.photos/800/600?random=${Date.now() + index}&category=${category}`,
    thumbnail: `https://picsum.photos/300/200?random=${Date.now() + index}&category=${category}`,
    title: `${query} image ${index + 1}`,
    source: 'demo' as const,
    width: 800,
    height: 600,
    alt: `${query} related image`,
    photographer: 'Lorem Picsum'
  }));
};

// Main search function that aggregates results from all sources
export const searchImages = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  try {
    // Search all sources in parallel
    const [unsplashResults, pexelsResults, pixabayResults] = await Promise.allSettled([
      searchUnsplash(query, page),
      searchPexels(query, page),
      searchPixabay(query, page)
    ]);

    // Collect successful results
    const allImages: ImageSearchResult[] = [];
    
    if (unsplashResults.status === 'fulfilled') {
      allImages.push(...unsplashResults.value.slice(0, 8));
    }
    
    if (pexelsResults.status === 'fulfilled') {
      allImages.push(...pexelsResults.value.slice(0, 8));
    }
    
    if (pixabayResults.status === 'fulfilled') {
      allImages.push(...pixabayResults.value.slice(0, 4));
    }

    // If we have images, shuffle them for variety
    if (allImages.length > 0) {
      // Simple shuffle algorithm
      for (let i = allImages.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allImages[i], allImages[j]] = [allImages[j], allImages[i]];
      }
      return allImages.slice(0, 20); // Return up to 20 images
    }

    // Fallback to demo images if all APIs fail
    console.warn('All image search APIs failed, using demo images');
    return generateDemoImages(query);

  } catch (error) {
    console.error('Error in searchImages:', error);
    return generateDemoImages(query);
  }
};

// Backward compatibility function
export const searchUnsplashImages = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  return searchImages(query, page);
};

// Function to get trending/popular images
export const getTrendingImages = async (): Promise<ImageSearchResult[]> => {
  const trendingQueries = ['technology', 'business', 'nature', 'architecture', 'people'];
  const randomQuery = trendingQueries[Math.floor(Math.random() * trendingQueries.length)];
  return searchUnsplashImages(randomQuery);
};

// Search suggestions based on popular categories
export const getSearchSuggestions = (): string[] => {
  return [
    'business',
    'technology',
    'people',
    'nature',
    'architecture',
    'food',
    'travel',
    'abstract',
    'city',
    'office',
    'team',
    'startup',
    'innovation',
    'creative',
    'professional'
  ];
};

// Function to get images by category
export const getImagesByCategory = async (category: string): Promise<ImageSearchResult[]> => {
  return searchUnsplashImages(category);
};
