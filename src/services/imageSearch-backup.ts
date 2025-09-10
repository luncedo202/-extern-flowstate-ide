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


// Enhanced demo image generation with better variety
const generateDemoImages = (query: string, count: number = 20): ImageSearchResult[] => {
  const categories = {
    'business': ['office', 'meeting', 'handshake', 'laptop', 'presentation'],
    'technology': ['computer', 'phone', 'code', 'data', 'innovation'],
    'nature': ['landscape', 'forest', 'mountain', 'ocean', 'sunset'],
    'people': ['team', 'portrait', 'group', 'professional', 'community'],
    'abstract': ['geometric', 'pattern', 'artistic', 'modern', 'creative'],
    'city': ['skyline', 'urban', 'architecture', 'street', 'downtown'],
    'food': ['restaurant', 'cooking', 'fresh', 'gourmet', 'healthy'],
    'travel': ['destination', 'adventure', 'culture', 'exploration', 'journey']
  };
  
  const queryLower = query.toLowerCase();
  let categoryKeywords = categories.nature; // default
  
  for (const [cat, keywords] of Object.entries(categories)) {
    if (queryLower.includes(cat) || keywords.some(k => queryLower.includes(k))) {
      categoryKeywords = keywords;
      break;
    }
  }
  
  return Array.from({ length: count }, (_, index) => {
    const keyword = categoryKeywords[index % categoryKeywords.length];
    const seed = `${query}-${keyword}-${index}`.replace(/\s+/g, '-');
    
    return {
      id: `demo-${seed}`,
      url: `https://picsum.photos/800/600?random=${seed}`,
      thumbnail: `https://picsum.photos/300/200?random=${seed}`,
      title: `${query} - ${keyword} image ${index + 1}`,
      source: 'demo' as const,
      width: 800,
      height: 600,
      alt: `${query} related ${keyword} image`,
      photographer: 'Lorem Picsum'
    };
  });
};

// Unsplash API with better error handling
const searchUnsplash = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
  
  // Skip API call if no valid key or it's a demo key
  if (!accessKey || accessKey === 'demo' || accessKey.includes('demo')) {
    console.info('Unsplash: Using demo images (no valid API key)');
    return [];
  }
  
  try {
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=8&client_id=${accessKey}`
    );
    
    if (!response.ok) {
      if (response.status === 403) {
        console.warn('Unsplash: API key invalid or rate limited');
      } else {
        console.warn('Unsplash: API request failed with status', response.status);
      }
      return [];
    }
    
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
      photographer: photo.user.name,
      photographerUrl: photo.user.links?.html
    }));
  } catch (error) {
    console.warn('Unsplash API failed:', error);
    return [];
  }
};

// Pexels API with CORS handling
const searchPexels = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  const apiKey = import.meta.env.VITE_PEXELS_API_KEY;
  
  // Skip API call if no valid key or it's a demo key
  if (!apiKey || apiKey.includes('demo')) {
    console.info('Pexels: Using demo images (no valid API key)');
    return [];
  }
  
  try {
    // Note: Pexels requires server-side requests due to CORS
    // For demo purposes, we'll skip this API
    console.info('Pexels: API requires server-side implementation due to CORS');
    return [];
  } catch (error) {
    console.warn('Pexels API failed:', error);
    return [];
  }
};

// Pixabay API with better error handling
const searchPixabay = async (query: string, page: number = 1): Promise<ImageSearchResult[]> => {
  const apiKey = import.meta.env.VITE_PIXABAY_API_KEY;
  
  // Skip API call if no valid key or it's a demo key
  if (!apiKey || apiKey.includes('demo')) {
    console.info('Pixabay: Using demo images (no valid API key)');
    return [];
  }
  
  try {
    const response = await fetch(
      `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(query)}&image_type=photo&category=all&min_width=640&page=${page}&per_page=4&safesearch=true`
    );
    
    if (!response.ok) {
      console.warn('Pixabay: API request failed with status', response.status);
      return [];
    }
    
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
