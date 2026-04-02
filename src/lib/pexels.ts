// Pexels API Service — Video search for Reel Generator
// Uses server-side API route to avoid CORS issues

export interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  duration: number;
  url: string;
  image: string; // thumbnail
  user: {
    name: string;
    url: string;
  };
  video_files: PexelsVideoFile[];
}

export interface PexelsVideoFile {
  id: number;
  quality: 'hd' | 'sd' | 'uhd';
  file_type: string;
  width: number;
  height: number;
  link: string;
}

export interface PexelsVideoSearchResult {
  page: number;
  per_page: number;
  total_results: number;
  videos: PexelsVideo[];
}

/**
 * Search for videos on Pexels by topic (via server-side API route)
 */
export async function searchPexelsVideos(
  query: string,
  options: {
    perPage?: number;
    page?: number;
    orientation?: 'landscape' | 'portrait' | 'square';
    size?: 'large' | 'medium' | 'small';
  } = {}
): Promise<PexelsVideoSearchResult> {
  const { perPage = 6, page = 1, orientation = 'portrait', size = 'medium' } = options;

  const params = new URLSearchParams({
    query,
    per_page: String(perPage),
    page: String(page),
    orientation,
    size,
  });

  const response = await fetch(`/api/pexels-videos?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Pexels API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get the best quality video file URL for a given video (preferring HD portrait)
 */
export function getBestVideoFile(video: PexelsVideo, preferPortrait = true): string {
  const files = video.video_files
    .filter(f => f.file_type === 'video/mp4')
    .sort((a, b) => {
      // Prefer portrait (height > width) for reels
      if (preferPortrait) {
        const aPortrait = a.height > a.width ? 1 : 0;
        const bPortrait = b.height > b.width ? 1 : 0;
        if (aPortrait !== bPortrait) return bPortrait - aPortrait;
      }
      // Then prefer HD
      const qualityOrder = { uhd: 3, hd: 2, sd: 1 };
      return (qualityOrder[b.quality] || 0) - (qualityOrder[a.quality] || 0);
    });

  return files[0]?.link || '';
}

/**
 * Get a suitable thumbnail for a Pexels video
 */
export function getVideoThumbnail(video: PexelsVideo): string {
  return video.image;
}
