export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

export function getDaysUntil(date: Date): number {
  const today = new Date();
  const targetDate = new Date(date);
  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function getBestPostingTime(platform: string): string {
  const times = {
    'Instagram': '6:00 PM - 9:00 PM',
    'Facebook': '1:00 PM - 3:00 PM',
    'LinkedIn': '9:00 AM - 11:00 AM',
    'Twitter': '12:00 PM - 3:00 PM'
  };
  return times[platform as keyof typeof times] || '6:00 PM';
}

export function generateMockMetrics() {
  return {
    reach: Math.floor(Math.random() * 50000) + 10000,
    engagement: Math.floor(Math.random() * 5000) + 1000,
    ctr: Math.random() * 5 + 1,
    profileVisits: Math.floor(Math.random() * 2000) + 500,
    followers: Math.floor(Math.random() * 10000) + 1000
  };
}

export function generateMockInsights(): string[] {
  const insights = [
    'Carousel posts perform 2.4x better than single images',
    'Evening posts get 35% more engagement',
    'Videos with captions increase watch time by 80%',
    'Posts with questions get 50% more comments',
    'User-generated content builds 3x more trust',
    'Behind-the-scenes content increases authenticity',
    'Educational posts get shared 2x more',
    'Consistent posting improves reach by 40%',
    'Stories with polls increase engagement by 60%',
    'Influencer collaborations boost visibility by 150%'
  ];
  
  return insights.slice(0, 3);
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}
