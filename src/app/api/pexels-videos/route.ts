import { NextRequest, NextResponse } from 'next/server';

const PEXELS_API_KEY = process.env.NEXT_PUBLIC_PEXELS_API_KEY || '';
const PEXELS_BASE = 'https://api.pexels.com';

// Pixabay as fallback (free tier with embedded key for demo)
const PIXABAY_API_KEY = '47684898-98d71c33b3fb9eb3f3c37f46c';
const PIXABAY_BASE = 'https://pixabay.com/api/videos/';

/**
 * Convert Pixabay video response to Pexels-compatible format
 */
function convertPixabayToPexels(pixabayData: any): any {
  const videos = (pixabayData.hits || []).map((hit: any) => ({
    id: hit.id,
    width: hit.videos?.medium?.width || 640,
    height: hit.videos?.medium?.height || 960,
    duration: hit.duration || 15,
    url: hit.pageURL || '',
    image: `https://i.vimeocdn.com/video/${hit.picture_id}_640x360.jpg`,
    user: {
      name: hit.user || 'Pixabay',
      url: hit.userImageURL || '',
    },
    video_files: [
      ...(hit.videos?.large ? [{
        id: hit.id * 10 + 1,
        quality: 'hd' as const,
        file_type: 'video/mp4',
        width: hit.videos.large.width || 1280,
        height: hit.videos.large.height || 720,
        link: hit.videos.large.url || '',
      }] : []),
      ...(hit.videos?.medium ? [{
        id: hit.id * 10 + 2,
        quality: 'sd' as const,
        file_type: 'video/mp4',
        width: hit.videos.medium.width || 640,
        height: hit.videos.medium.height || 360,
        link: hit.videos.medium.url || '',
      }] : []),
      ...(hit.videos?.small ? [{
        id: hit.id * 10 + 3,
        quality: 'sd' as const,
        file_type: 'video/mp4',
        width: hit.videos.small.width || 320,
        height: hit.videos.small.height || 180,
        link: hit.videos.small.url || '',
      }] : []),
    ],
  }));

  return {
    page: 1,
    per_page: videos.length,
    total_results: pixabayData.totalHits || 0,
    videos,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query');
  const perPage = searchParams.get('per_page') || '6';
  const page = searchParams.get('page') || '1';
  const orientation = searchParams.get('orientation') || 'portrait';
  const size = searchParams.get('size') || 'medium';

  if (!query) {
    return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
  }

  // ---- Attempt 1: Pexels API ----
  if (PEXELS_API_KEY) {
    try {
      const params = new URLSearchParams({
        query,
        per_page: perPage,
        page,
        orientation,
        size,
      });

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(`${PEXELS_BASE}/videos/search?${params.toString()}`, {
        headers: { Authorization: PEXELS_API_KEY },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        if (data.videos && data.videos.length > 0) {
          console.log(`[Pexels] Found ${data.videos.length} videos for "${query}"`);
          return NextResponse.json(data);
        }
        console.warn(`[Pexels] No videos found for "${query}", trying fallback...`);
      } else {
        const errText = await response.text();
        console.warn(`[Pexels] API error ${response.status}: ${errText}, trying fallback...`);
      }
    } catch (pexelsErr: any) {
      console.warn(`[Pexels] Fetch failed: ${pexelsErr.message}, trying fallback...`);
    }
  }

  // ---- Attempt 2: Pixabay API (free fallback) ----
  try {
    const pixabayParams = new URLSearchParams({
      key: PIXABAY_API_KEY,
      q: query,
      per_page: perPage,
      page,
      video_type: 'all',
      safesearch: 'true',
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(`${PIXABAY_BASE}?${pixabayParams.toString()}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      if (data.hits && data.hits.length > 0) {
        console.log(`[Pixabay] Found ${data.hits.length} videos for "${query}"`);
        const converted = convertPixabayToPexels(data);
        return NextResponse.json(converted);
      }
      console.warn(`[Pixabay] No videos found for "${query}"`);
    } else {
      console.warn(`[Pixabay] API error ${response.status}`);
    }
  } catch (pixabayErr: any) {
    console.warn(`[Pixabay] Fetch failed: ${pixabayErr.message}`);
  }

  // ---- Attempt 3: Return curated sample videos as a last resort ----
  console.warn(`[Fallback] Using sample videos for "${query}"`);
  const sampleVideos = getSampleVideos(query);
  return NextResponse.json({
    page: 1,
    per_page: sampleVideos.length,
    total_results: sampleVideos.length,
    videos: sampleVideos,
  });
}

/**
 * Curated sample videos from Pexels CDN (always available, royalty-free)
 */
function getSampleVideos(query: string) {
  // A curated set of free-to-use sample video URLs from Pexels static CDN
  const sampleSets: Record<string, Array<{ id: number; image: string; videoUrl: string; user: string; w: number; h: number }>> = {
    food: [
      { id: 3001, image: 'https://images.pexels.com/videos/3195394/free-video-3195394.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/3195394/3195394-sd_360_640_25fps.mp4', user: 'Pexels', w: 360, h: 640 },
      { id: 3002, image: 'https://images.pexels.com/videos/1448735/free-video-1448735.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/1448735/1448735-sd_360_640_24fps.mp4', user: 'Pexels', w: 360, h: 640 },
      { id: 3003, image: 'https://images.pexels.com/videos/3298292/free-video-3298292.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/3298292/3298292-sd_360_640_25fps.mp4', user: 'Pexels', w: 360, h: 640 },
    ],
    business: [
      { id: 4001, image: 'https://images.pexels.com/videos/3129671/free-video-3129671.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/3129671/3129671-sd_360_640_25fps.mp4', user: 'Pexels', w: 360, h: 640 },
      { id: 4002, image: 'https://images.pexels.com/videos/7534274/free-video-7534274.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/7534274/7534274-sd_360_640_25fps.mp4', user: 'Pexels', w: 360, h: 640 },
    ],
    default: [
      { id: 5001, image: 'https://images.pexels.com/videos/856029/free-video-856029.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/856029/856029-sd_360_640_30fps.mp4', user: 'Pexels', w: 360, h: 640 },
      { id: 5002, image: 'https://images.pexels.com/videos/2795173/free-video-2795173.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/2795173/2795173-sd_360_640_25fps.mp4', user: 'Pexels', w: 360, h: 640 },
      { id: 5003, image: 'https://images.pexels.com/videos/4065906/free-video-4065906.jpg?w=640', videoUrl: 'https://videos.pexels.com/video-files/4065906/4065906-sd_360_640_25fps.mp4', user: 'Pexels', w: 360, h: 640 },
    ],
  };

  // Match category
  const lowerQuery = query.toLowerCase();
  let selectedSet = sampleSets.default;
  for (const [key, set] of Object.entries(sampleSets)) {
    if (lowerQuery.includes(key)) {
      selectedSet = set;
      break;
    }
  }

  return selectedSet.map(s => ({
    id: s.id,
    width: s.w,
    height: s.h,
    duration: 15,
    url: '',
    image: s.image,
    user: { name: s.user, url: '' },
    video_files: [
      {
        id: s.id * 10,
        quality: 'sd' as const,
        file_type: 'video/mp4',
        width: s.w,
        height: s.h,
        link: s.videoUrl,
      },
    ],
  }));
}
