export interface BusinessProfile {
  id: string;
  name: string;
  category: string;
  description: string;
  targetAudience: string;
  goals: string[];
  tone: string;
  website?: string;
  uniqueSellingPoints: string[];
  contentPillars: string[];
  campaignStrategy: string;
  createdAt: Date;
}

export interface ContentPlan {
  id: string;
  businessId: string;
  day: string;
  platform: 'Instagram' | 'Facebook' | 'LinkedIn' | 'Twitter';
  postType: 'Reel' | 'Carousel' | 'Story' | 'Post';
  caption: string;
  hashtags: string[];
  bestTime: string;
  goal: 'engagement' | 'sales' | 'reach' | 'awareness';
  festival?: string;
}

export interface CaptionVariation {
  id: string;
  text: string;
  hashtags: string[];
  cta: string;
  tone: string;
}

export interface Festival {
  id: string;
  name: string;
  date: Date;
  category: 'religious' | 'cultural' | 'national' | 'seasonal';
  description: string;
  campaignIdeas: string[];
}

export interface AdRecommendation {
  objective: string;
  targetAudience: string;
  budgetAllocation: {
    awareness: number;
    consideration: number;
    conversion: number;
  };
  bestFormats: string[];
  estimatedROI: string;
}

export interface PerformanceMetrics {
  reach: number;
  engagement: number;
  ctr: number;
  profileVisits: number;
  followers: number;
  bestPerformingPost: string;
  insights: string[];
}

export interface OnboardingData {
  businessName: string;
  category: string;
  description: string;
  targetAudience: string;
  goals: string[];
  tone: string;
  website?: string;
}

export interface DailyAction {
  id: string;
  type: 'post' | 'campaign' | 'analysis' | 'optimization';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: string;
}

export interface AIPostCreator {
  id: string;
  content: string;
  caption: string;
  hashtags: string[];
  cta: string;
  imageUrl?: string;
  imagePrompt?: string;
  tone: string;
  status: 'draft' | 'generated' | 'posted' | 'scheduled';
  createdAt: Date;
  scheduledFor?: Date;
  postedAt?: Date;
  instagramPostId?: string;
}

export interface InstagramAccount {
  id: string;
  username: string;
  accessToken: string;
  userId: string;
  connectedAt: Date;
  isActive: boolean;
}

export interface PostSuggestion {
  type: 'improve_caption' | 'change_tone' | 'regenerate_image' | 'add_emojis' | 'modify_hashtags';
  description: string;
  action: string;
}

export interface FestivalCampaign {
  name: string;
  description: string;
  targetAudience: string;
  platform: string;
  contentType: string;
  creativeAngle: string;
  cta: string;
  tags: string[];
  outcome: string;
  budget: 'low' | 'medium' | 'high';
}

export interface ImageGenerationOptions {
  style: 'realistic' | 'artistic' | 'minimalist' | 'vibrant' | 'professional';
  aspectRatio: '1:1' | '4:5' | '16:9' | '9:16';
  quality: 'standard' | 'high';
}
