import { NextRequest, NextResponse } from 'next/server';

// In-memory store for shared posts (hackathon — no DB needed)
// In production, use Redis/Firebase/MongoDB
const sharedPosts = new Map<string, {
  id: string;
  caption: string;
  hashtags: string[];
  cta: string;
  imageUrl: string;
  businessName: string;
  createdAt: number;
  expiresAt: number;
}>();

// Clean up expired posts every request
function cleanExpired() {
  const now = Date.now();
  for (const [key, post] of sharedPosts) {
    if (now > post.expiresAt) {
      sharedPosts.delete(key);
    }
  }
}

// POST — Store a post for mobile sharing
export async function POST(request: NextRequest) {
  try {
    cleanExpired();

    const body = await request.json();
    const { caption, hashtags, cta, imageUrl, businessName } = body;

    if (!caption || !imageUrl) {
      return NextResponse.json(
        { error: 'Caption and imageUrl are required' },
        { status: 400 }
      );
    }

    // Generate a short unique ID
    const id = generateShortId();
    const now = Date.now();

    const postData = {
      id,
      caption,
      hashtags: hashtags || [],
      cta: cta || '',
      imageUrl,
      businessName: businessName || 'My Business',
      createdAt: now,
      expiresAt: now + 30 * 60 * 1000, // 30 min expiry
    };

    sharedPosts.set(id, postData);

    return NextResponse.json({
      success: true,
      id,
      shareUrl: `/share/${id}`,
      expiresIn: '30 minutes',
    });
  } catch (error) {
    console.error('Share post error:', error);
    return NextResponse.json(
      { error: 'Failed to create share link' },
      { status: 500 }
    );
  }
}

// GET — Retrieve a shared post by ID
export async function GET(request: NextRequest) {
  try {
    cleanExpired();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      );
    }

    const post = sharedPosts.get(id);

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found or expired' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, post });
  } catch (error) {
    console.error('Get shared post error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve post' },
      { status: 500 }
    );
  }
}

function generateShortId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
