import { InstagramAccount } from '@/types';

// Instagram OAuth configuration
const INSTAGRAM_CONFIG = {
  clientId: process.env.NEXT_PUBLIC_INSTAGRAM_CLIENT_ID || '',
  clientSecret: process.env.INSTAGRAM_CLIENT_SECRET || '',
  redirectUri: process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI || 'http://localhost:3000/auth/instagram/callback',
  scope: 'instagram_basic,instagram_content_publish,pages_show_list',
  apiBaseUrl: 'https://graph.instagram.com',
  facebookApiBaseUrl: 'https://graph.facebook.com'
};

export function getInstagramAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: INSTAGRAM_CONFIG.clientId,
    redirect_uri: INSTAGRAM_CONFIG.redirectUri,
    scope: INSTAGRAM_CONFIG.scope,
    response_type: 'code',
    state: generateState()
  });

  return `https://api.instagram.com/oauth/authorize?${params.toString()}`;
}

export function generateState(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export async function exchangeCodeForToken(code: string): Promise<{
  access_token: string;
  user_id: string;
}> {
  try {
    const response = await fetch('https://api.instagram.com/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: INSTAGRAM_CONFIG.clientId,
        client_secret: INSTAGRAM_CONFIG.clientSecret,
        grant_type: 'authorization_code',
        redirect_uri: INSTAGRAM_CONFIG.redirectUri,
        code,
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error_description || 'Failed to exchange code for token');
    }

    return data;
  } catch (error) {
    console.error('Error exchanging code for token:', error);
    throw error;
  }
}

export async function getLongLivedToken(shortLivedToken: string): Promise<{
  access_token: string;
  expires_in: number;
}> {
  try {
    const response = await fetch(
      `${INSTAGRAM_CONFIG.apiBaseUrl}/access_token?grant_type=ig_exchange_token&client_secret=${INSTAGRAM_CONFIG.clientSecret}&access_token=${shortLivedToken}`
    );

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to get long-lived token');
    }

    return data;
  } catch (error) {
    console.error('Error getting long-lived token:', error);
    throw error;
  }
}

export async function getInstagramUserInfo(accessToken: string): Promise<{
  id: string;
  username: string;
  account_type: string;
  media_count: number;
}> {
  try {
    const response = await fetch(
      `${INSTAGRAM_CONFIG.apiBaseUrl}/me?fields=id,username,account_type,media_count&access_token=${accessToken}`
    );

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to get user info');
    }

    return data;
  } catch (error) {
    console.error('Error getting user info:', error);
    throw error;
  }
}

export async function createInstagramMediaContainer(
  accessToken: string,
  imageUrl: string,
  caption: string
): Promise<{ id: string }> {
  try {
    const response = await fetch(`${INSTAGRAM_CONFIG.apiBaseUrl}/me/media`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_url: imageUrl,
        caption: caption,
        media_type: 'IMAGE',
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to create media container');
    }

    return data;
  } catch (error) {
    console.error('Error creating media container:', error);
    throw error;
  }
}

export async function publishInstagramMedia(
  accessToken: string,
  creationId: string
): Promise<{ id: string }> {
  try {
    const response = await fetch(`${INSTAGRAM_CONFIG.apiBaseUrl}/me/media_publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        creation_id: creationId,
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to publish media');
    }

    return data;
  } catch (error) {
    console.error('Error publishing media:', error);
    throw error;
  }
}

export async function postToInstagram(
  accessToken: string,
  imageUrl: string,
  caption: string
): Promise<{ id: string; url: string }> {
  try {
    // Step 1: Create media container
    const container = await createInstagramMediaContainer(accessToken, imageUrl, caption);
    
    // Step 2: Wait a bit for processing (Instagram recommendation)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 3: Publish the media
    const published = await publishInstagramMedia(accessToken, container.id);
    
    return {
      id: published.id,
      url: `https://www.instagram.com/p/${published.id}/`
    };
  } catch (error) {
    console.error('Error posting to Instagram:', error);
    throw error;
  }
}

export async function refreshInstagramToken(accessToken: string): Promise<{
  access_token: string;
  expires_in: number;
}> {
  try {
    const response = await fetch(
      `${INSTAGRAM_CONFIG.apiBaseUrl}/refresh_access_token?grant_type=ig_refresh_token&access_token=${accessToken}`
    );

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to refresh token');
    }

    return data;
  } catch (error) {
    console.error('Error refreshing token:', error);
    throw error;
  }
}

// Utility functions for local storage
export function saveInstagramAccount(account: InstagramAccount): void {
  if (typeof window !== 'undefined') {
    const accounts = getInstagramAccounts();
    accounts.push(account);
    localStorage.setItem('instagram_accounts', JSON.stringify(accounts));
  }
}

export function getInstagramAccounts(): InstagramAccount[] {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('instagram_accounts');
    return stored ? JSON.parse(stored) : [];
  }
  return [];
}

export function removeInstagramAccount(accountId: string): void {
  if (typeof window !== 'undefined') {
    const accounts = getInstagramAccounts();
    const filtered = accounts.filter(acc => acc.id !== accountId);
    localStorage.setItem('instagram_accounts', JSON.stringify(filtered));
  }
}

export function getActiveInstagramAccount(): InstagramAccount | null {
  if (typeof window !== 'undefined') {
    const accounts = getInstagramAccounts();
    return accounts.find(acc => acc.isActive) || null;
  }
  return null;
}
