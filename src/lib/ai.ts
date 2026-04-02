import { GoogleGenAI } from '@google/genai';
import { generateSmartBusinessProfile, generateSmartContentCalendar, generateSmartCaptions, generateSmartFestivalCampaigns } from './smart-mock-data';
import { AIPostCreator, ImageGenerationOptions, PostSuggestion } from '@/types';

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || '' });
const MODEL = 'gemini-2.5-flash';

// Helper to safely parse JSON from Gemini response
function extractJSON(text: string): any {
  // Try to find JSON object
  const objectMatch = text.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    try { return JSON.parse(objectMatch[0]); } catch {}
  }
  // Try to find JSON array
  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try { return JSON.parse(arrayMatch[0]); } catch {}
  }
  return null;
}

// ============================================================
// 1. BUSINESS PROFILE GENERATION — Real Gemini AI
// ============================================================
export async function generateBusinessProfile(data: {
  name: string;
  category: string;
  description: string;
  targetAudience: string;
  goals: string[];
  tone: string;
}) {
  try {
    const prompt = `You are an expert business strategist and marketing consultant for Indian small businesses.

Analyze the following business and generate a comprehensive marketing profile:

Business Name: ${data.name}
Category: ${data.category}
Description: ${data.description}
Target Audience: ${data.targetAudience}
Goals: ${data.goals.join(', ')}
Brand Tone: ${data.tone}

Generate a detailed business profile in JSON format:
{
  "summary": "A compelling 2-3 sentence business summary highlighting the value proposition",
  "audiencePersona": "A detailed description of the ideal customer persona (2-3 sentences)",
  "uniqueSellingPoints": ["USP 1", "USP 2", "USP 3", "USP 4"],
  "brandTone": "${data.tone}",
  "contentPillars": ["Pillar 1", "Pillar 2", "Pillar 3", "Pillar 4"],
  "campaignStrategy": "A detailed 2-3 sentence campaign strategy tailored to this specific business"
}

Make it specific to this business, not generic. Consider the Indian market context. Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text ?? '';
    const parsed = extractJSON(text);

    if (parsed && parsed.summary && parsed.uniqueSellingPoints) {
      return {
        summary: parsed.summary,
        audiencePersona: parsed.audiencePersona || data.targetAudience,
        uniqueSellingPoints: parsed.uniqueSellingPoints,
        brandTone: parsed.brandTone || data.tone,
        contentPillars: parsed.contentPillars || [],
        campaignStrategy: parsed.campaignStrategy || '',
      };
    }

    throw new Error('Invalid response structure');
  } catch (error) {
    console.warn('Gemini API unavailable, using fallback for BusinessProfile');
    return generateSmartBusinessProfile(data);
  }
}

// ============================================================
// 2. CONTENT CALENDAR GENERATION — Real Gemini AI
// ============================================================
export async function generateContentCalendar(profile: any) {
  try {
    const prompt = `You are a social media content strategist specializing in Indian small businesses.

Create a 7-day content calendar for this business:
Business: ${profile.name || 'Business'}
Category: ${profile.category || 'General'}
Audience: ${profile.targetAudience || profile.audiencePersona || 'General audience'}
Content Pillars: ${(profile.contentPillars || []).join(', ')}
Brand Tone: ${profile.tone || profile.brandTone || 'Professional'}

Generate a JSON array of exactly 7 content items (one per day, Monday to Sunday):
[
  {
    "day": "Monday",
    "platform": "Instagram",
    "postType": "Reel",
    "caption": "The full caption text for this post (2-3 sentences, engaging and specific to the business)",
    "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3", "#hashtag4", "#hashtag5"],
    "bestTime": "6:00 PM",
    "goal": "engagement"
  }
]

Rules:
- Use platforms: Instagram, Facebook, LinkedIn, Twitter
- Use post types: Reel, Carousel, Story, Post
- Use goals: engagement, sales, reach, awareness
- Make captions specific and creative for this business
- Include Indian market relevant hashtags
- Vary platforms, post types, and goals across the week
- Best times should be IST (Indian Standard Time)

Return ONLY the JSON array.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text ?? '';
    const parsed = extractJSON(text);

    if (Array.isArray(parsed) && parsed.length >= 7) {
      return parsed.slice(0, 7).map((item: any, i: number) => ({
        day: item.day || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i],
        platform: item.platform || 'Instagram',
        postType: item.postType || 'Post',
        caption: item.caption || '',
        hashtags: item.hashtags || [],
        bestTime: item.bestTime || '6:00 PM',
        goal: item.goal || 'engagement',
      }));
    }

    throw new Error('Invalid calendar response');
  } catch (error) {
    console.warn('Gemini API unavailable, using fallback for ContentCalendar');
    return generateSmartContentCalendar(profile);
  }
}

// ============================================================
// 3. CAPTION GENERATION — Real Gemini AI
// ============================================================
export async function generateCaptions(productDetails: string, tone: string) {
  try {
    const prompt = `You are a social media copywriter expert for Indian small businesses.

Generate 3 engaging social media captions for the following:
Product/Service: ${productDetails}
Tone: ${tone}

Create captions tailored to the Indian market. Return a JSON array:
[
  {
    "text": "The full engaging caption (2-3 sentences, specific and creative)",
    "hashtags": ["#relevant1", "#relevant2", "#relevant3", "#relevant4", "#relevant5"],
    "cta": "A compelling call-to-action sentence"
  },
  {
    "text": "Second variation with different angle",
    "hashtags": ["#different1", "#different2", "#different3", "#different4", "#different5"],
    "cta": "Different call-to-action"
  },
  {
    "text": "Third variation with unique approach",
    "hashtags": ["#unique1", "#unique2", "#unique3", "#unique4", "#unique5"],
    "cta": "Third call-to-action"
  }
]

Rules:
- Each caption should have a different angle/approach
- Include relevant emojis
- Hashtags should be mix of popular and niche
- CTAs should be action-oriented
- Consider Indian audience preferences
- Make each one genuinely different, not just rephrased

Return ONLY the JSON array.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text ?? '';
    const parsed = extractJSON(text);

    if (Array.isArray(parsed) && parsed.length >= 3) {
      return parsed.slice(0, 3).map((item: any) => ({
        text: item.text || '',
        hashtags: item.hashtags || [],
        cta: item.cta || '',
      }));
    }

    throw new Error('Invalid captions response');
  } catch (error) {
    console.warn('Gemini API unavailable, using fallback for Captions');
    return generateSmartCaptions(productDetails, tone);
  }
}

// ============================================================
// 4. FESTIVAL CAMPAIGNS — Real Gemini AI
// ============================================================
export async function generateFestivalCampaigns(festival: string, businessCategory: string) {
  try {
    const prompt = `You are a festive marketing expert specializing in Indian festivals and small business marketing.

Create 3 unique marketing campaign ideas for:
Festival: ${festival}
Business Category: ${businessCategory}

Generate creative, actionable campaigns tailored to the Indian market. Return a JSON array:
[
  {
    "name": "Creative Campaign Name",
    "description": "Detailed description of the campaign (3-4 sentences explaining the concept, execution, and expected impact)",
    "targetAudience": "Specific target audience for this campaign",
    "platform": "Primary platform (e.g. Instagram, WhatsApp, Facebook, YouTube, LinkedIn)",
    "contentType": "Content format (e.g. Reel, Carousel, Story, Post, Video, Poster)",
    "creativeAngle": "The unique creative hook or storytelling angle for the campaign (1-2 sentences)",
    "cta": "A clear, actionable call-to-action (e.g. 'Shop Now & Get 30% Off!', 'Book Your Spot Today!')",
    "tags": ["#Sales", "#Engagement", "#Awareness"],
    "outcome": "Expected measurable outcome (e.g., 'Increase sales by 40% during festival season')",
    "budget": "low" or "medium" or "high"
  }
]

Rules:
- Campaign names should be catchy and festival-themed
- Descriptions should be actionable and specific
- Platform should be the BEST platform for this campaign type
- Content type should match the platform (Reels for Instagram, Stories for WhatsApp, etc.)
- Creative angle should be unique and emotionally engaging
- CTA should drive immediate action
- Tags must be from: #Sales, #Engagement, #Awareness, #Branding, #LeadGen, #Community, #Loyalty, #Seasonal, #Viral, #UGC
- Include 2-4 relevant tags per campaign
- Mix budget levels (one low, one medium, one high)
- Make outcomes specific and measurable
- Consider Indian cultural sensitivities

Return ONLY the JSON array.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text ?? '';
    const parsed = extractJSON(text);

    if (Array.isArray(parsed) && parsed.length >= 3) {
      return parsed.slice(0, 3).map((item: any) => ({
        name: item.name || '',
        description: item.description || '',
        targetAudience: item.targetAudience || '',
        platform: item.platform || 'Instagram',
        contentType: item.contentType || 'Post',
        creativeAngle: item.creativeAngle || '',
        cta: item.cta || 'Check it out today!',
        tags: item.tags || ['#Engagement'],
        outcome: item.outcome || '',
        budget: item.budget || 'medium',
      }));
    }

    throw new Error('Invalid festival campaigns response');
  } catch (error) {
    console.warn('Gemini API unavailable, using fallback for FestivalCampaigns');
    return generateSmartFestivalCampaigns(festival, businessCategory);
  }
}

// ============================================================
// 5. POST CAPTION — Real Gemini AI
// ============================================================
export async function generatePostCaption(content: string, tone: string = 'professional'): Promise<{
  caption: string;
  hashtags: string[];
  cta: string;
}> {
  try {
    const prompt = `You are an expert social media content creator for Indian businesses.

Generate a high-quality social media caption for the following content. The tone should be ${tone}.

Content: ${content}

Please provide a JSON response:
{
  "caption": "A compelling caption (2-3 sentences, creative and engaging)",
  "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3", "#hashtag4", "#hashtag5", "#hashtag6", "#hashtag7"],
  "cta": "A clear, action-oriented call-to-action"
}

Rules:
- Caption should be engaging, specific, and suitable for Instagram/Facebook
- Include relevant emojis in the caption
- 5-7 relevant hashtags (mix of popular and niche)
- CTA should drive action
- Consider Indian audience

Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text ?? '';
    const parsed = extractJSON(text);

    if (parsed && parsed.caption) {
      return {
        caption: parsed.caption,
        hashtags: parsed.hashtags || [],
        cta: parsed.cta || 'Check it out today!',
      };
    }

    throw new Error('Invalid caption response');
  } catch (error) {
    console.warn('Gemini API unavailable, using fallback for PostCaption');
    return generateSmartPostCaption(content, tone);
  }
}

// ============================================================
// 6. POST IMAGE — Uses API route for image generation
// ============================================================
export async function generatePostImage(content: string, options: ImageGenerationOptions): Promise<{
  imageUrl: string;
  imagePrompt: string;
}> {
  try {
    // Pass user's raw prompt directly to Pollinations
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: content }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate image');
    }

    return await response.json();
  } catch (error) {
    console.warn('Image generation fallback to direct Pollinations URL');
    // Fallback: direct Pollinations URL
    return {
      imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(content)}`,
      imagePrompt: content
    };
  }
}

// ============================================================
// 7. POST SUGGESTIONS — Real Gemini AI
// ============================================================
export async function generatePostSuggestions(post: AIPostCreator): Promise<PostSuggestion[]> {
  try {
    const prompt = `You are a social media optimization expert for Indian businesses.

Analyze this social media post and provide 4 specific, actionable suggestions to improve it:

Caption: ${post.caption}
Hashtags: ${post.hashtags.join(', ')}
CTA: ${post.cta}
Tone: ${post.tone}

Provide suggestions as a JSON array:
[
  {
    "type": "improve_caption",
    "description": "Why and how to improve the caption (1 sentence)",
    "action": "The improved caption text"
  },
  {
    "type": "add_emojis",
    "description": "Suggest emojis to add (1 sentence)",
    "action": "The emojis to add: ✨🚀💎"
  },
  {
    "type": "modify_hashtags",
    "description": "Suggest better hashtags (1 sentence)",
    "action": "#better1 #better2 #better3 #better4 #better5"
  },
  {
    "type": "change_tone",
    "description": "Suggest an alternative tone (1 sentence)",
    "action": "The suggested tone name"
  }
]

Types must be one of: improve_caption, change_tone, add_emojis, modify_hashtags
Return ONLY the JSON array.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text ?? '';
    const parsed = extractJSON(text);

    if (Array.isArray(parsed) && parsed.length >= 1) {
      return parsed.map((item: any) => ({
        type: item.type || 'improve_caption',
        description: item.description || '',
        action: item.action || '',
      }));
    }

    throw new Error('Invalid suggestions response');
  } catch (error) {
    console.warn('Gemini API unavailable, using fallback for PostSuggestions');
    return generateSmartPostSuggestions(post);
  }
}

// ============================================================
// FALLBACK FUNCTIONS (used only when Gemini API fails)
// ============================================================

function generateSmartPostCaption(content: string, tone: string) {
  const captions = {
    professional: {
      caption: `Discover the excellence of ${content}. Experience quality that speaks for itself.`,
      hashtags: ['#quality', '#professional', '#excellence', '#business', '#innovation'],
      cta: 'Learn more about our offerings today!'
    },
    casual: {
      caption: `Check out this amazing ${content}! You're going to love what we've created for you.`,
      hashtags: ['#amazing', '#love', '#awesome', '#lifestyle', '#trending'],
      cta: 'Tag someone who needs to see this!'
    },
    energetic: {
      caption: `🔥 EXCITING NEWS! ${content} is here and it is absolutely game-changing!`,
      hashtags: ['#exciting', '#gamechanger', '#new', '#launch', '#amazing'],
      cta: 'Get yours now before it is gone!'
    }
  };

  return captions[tone as keyof typeof captions] || captions.professional;
}

function generateSmartPostImage(content: string, options: ImageGenerationOptions) {
  const prompts = {
    realistic: `Professional product photography of ${content}, clean white background, studio lighting`,
    artistic: `Creative artistic interpretation of ${content}, vibrant colors, artistic composition`,
    minimalist: `Minimalist design featuring ${content}, clean lines, simple composition`,
    vibrant: `Colorful and vibrant presentation of ${content}, bold colors, dynamic composition`,
    professional: `Corporate style image of ${content}, professional setting, clean aesthetic`
  };

  return {
    imageUrl: `https://picsum.photos/800/800?random=${Date.now()}`,
    imagePrompt: prompts[options.style] || prompts.professional
  };
}

function generateSmartPostSuggestions(post: AIPostCreator): PostSuggestion[] {
  return [
    {
      type: 'improve_caption',
      description: 'Make your caption more engaging by adding a question or emotional hook',
      action: 'Ready to transform your experience? Discover what makes this special!'
    },
    {
      type: 'add_emojis',
      description: 'Add relevant emojis to increase visual appeal and engagement',
      action: '✨🚀💎 Add strategic emojis to highlight key points'
    },
    {
      type: 'modify_hashtags',
      description: 'Include trending hashtags in your niche for better reach',
      action: '#trending #viral #musthave #instagood'
    },
    {
      type: 'change_tone',
      description: 'Try a more energetic tone to drive more engagement',
      action: 'Switch to enthusiastic and exciting language'
    }
  ];
}

// ============================================================
// 8. REEL CONTENT GENERATION — Real Gemini AI
// ============================================================
export async function generateReelContent(topic: string, businessCategory: string = 'General'): Promise<{
  caption: string;
  hashtags: string[];
  viralScore: number;
  viralTips: string[];
  hookLine: string;
  ctaText: string;
  searchKeywords: string[];
  musicSuggestion: string;
}> {
  try {
    const prompt = `You are a viral social media reels expert specializing in Indian small business content.

Generate reel content for the following topic:
Topic: ${topic}
Business Category: ${businessCategory}

Create a complete reel content package in JSON format:
{
  "caption": "An engaging, viral-worthy caption for the reel (2-3 sentences, include emojis)",
  "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3", "#hashtag4", "#hashtag5", "#hashtag6", "#hashtag7", "#hashtag8", "#hashtag9", "#hashtag10"],
  "viralScore": 85,
  "viralTips": ["Tip 1 on how to make this reel go viral", "Tip 2", "Tip 3"],
  "hookLine": "A powerful opening hook line for the first 3 seconds of the reel",
  "ctaText": "A strong call-to-action for the end of the reel",
  "searchKeywords": ["keyword1", "keyword2", "keyword3"],
  "musicSuggestion": "Suggest a trending music/audio style that would work well (e.g., 'Upbeat Bollywood remix', 'Motivational background score')"
}

Rules:
- viralScore should be between 60-95 based on topic virality potential
- hashtags should be a mix of trending and niche (exactly 10)
- searchKeywords should be 3 simple English words to search for background video clips
- hookLine must grab attention in the first 3 seconds
- Consider Indian audience and trends
- Caption should be Instagram Reels optimized
- Make the content specific to the topic, not generic

Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text ?? '';
    const parsed = extractJSON(text);

    if (parsed && parsed.caption && parsed.hashtags) {
      return {
        caption: parsed.caption,
        hashtags: parsed.hashtags || [],
        viralScore: Math.min(95, Math.max(60, parsed.viralScore || 75)),
        viralTips: parsed.viralTips || ['Use trending audio', 'Post during peak hours', 'Hook viewers in first 3 seconds'],
        hookLine: parsed.hookLine || 'Wait for it...',
        ctaText: parsed.ctaText || 'Follow for more!',
        searchKeywords: parsed.searchKeywords || [topic.split(' ')[0], 'business', 'india'],
        musicSuggestion: parsed.musicSuggestion || 'Upbeat trending audio',
      };
    }

    throw new Error('Invalid reel content response');
  } catch (error) {
    console.warn('Gemini API unavailable, using fallback for ReelContent');
    return {
      caption: `🔥 ${topic} — This is going to change the game! Watch until the end for the best part. Save this for later! 💯`,
      hashtags: ['#reels', '#viral', '#trending', '#india', '#business', '#growth', '#motivation', '#explore', '#fyp', '#smallbusiness'],
      viralScore: 78,
      viralTips: [
        'Post between 7-9 PM IST for maximum reach',
        'Use trending audio to boost discoverability',
        'Add text overlay to hook viewers in first 3 seconds'
      ],
      hookLine: 'You need to see this! 👀',
      ctaText: 'Follow for more tips like this! 🚀',
      searchKeywords: [topic.split(' ')[0] || 'business', 'professional', 'india'],
      musicSuggestion: 'Upbeat motivational background music',
    };
  }
}
