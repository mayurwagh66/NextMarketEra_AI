'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Play, Image, FileText, Target, RefreshCw, Download } from 'lucide-react';
import { ContentPlan } from '@/types';
import { generateContentCalendar } from '@/lib/ai';
import { exportContentCalendarToPDF } from '@/utils/pdf-export';
import { PLATFORMS, POST_TYPES, GOALS } from '@/lib/constants';

interface ContentPlannerProps {
  businessProfile: any;
}

export default function ContentPlanner({ businessProfile }: ContentPlannerProps) {
  const [contentCalendar, setContentCalendar] = useState<ContentPlan[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  useEffect(() => {
    generateCalendar();
  }, [businessProfile]);

  const generateCalendar = async () => {
    setIsGenerating(true);
    try {
      const calendar = await generateContentCalendar(businessProfile);
      const formattedCalendar = calendar.map((item: any, index: number) => ({
        id: Math.random().toString(36).substr(2, 9),
        businessId: businessProfile.id || 'temp',
        day: item.day,
        platform: item.platform,
        postType: item.postType,
        caption: item.caption,
        hashtags: Array.isArray(item.hashtags) ? item.hashtags : [],
        bestTime: item.bestTime,
        goal: item.goal,
        festival: item.festival
      }));
      setContentCalendar(formattedCalendar);
    } catch (error) {
      console.error('Error generating calendar:', error);
      // Fallback content
      const fallbackCalendar = Array.from({ length: 7 }, (_, i) => ({
        id: Math.random().toString(36).substr(2, 9),
        businessId: businessProfile.id || 'temp',
        day: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i],
        platform: 'Instagram' as const,
        postType: 'Post' as const,
        caption: `Exciting update from ${businessProfile.name}! Stay tuned for more amazing content.`,
        hashtags: ['#business', '#growth', '#success'],
        bestTime: '6:00 PM',
        goal: 'engagement' as const
      }));
      setContentCalendar(fallbackCalendar);
    } finally {
      setIsGenerating(false);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Instagram': return <span className="text-pink-400">📷</span>;
      case 'Facebook': return <span className="text-blue-400">📘</span>;
      case 'LinkedIn': return <span className="text-blue-300">💼</span>;
      case 'Twitter': return <span className="text-sky-400">🐦</span>;
      default: return <Calendar className="w-5 h-5" />;
    }
  };

  const getPostTypeIcon = (postType: string) => {
    switch (postType) {
      case 'Reel': return <Play className="w-5 h-5" />;
      case 'Carousel': return <Image className="w-5 h-5" />;
      case 'Story': return <FileText className="w-5 h-5" />;
      case 'Post': return <FileText className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'Instagram': return 'bg-pink-500/20 text-pink-400 border-pink-500/30';
      case 'Facebook': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'LinkedIn': return 'bg-blue-600/20 text-blue-300 border-blue-600/30';
      case 'Twitter': return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getGoalColor = (goal: string) => {
    switch (goal) {
      case 'engagement': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'sales': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'reach': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'awareness': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const exportCalendar = async () => {
    try {
      const exported = await exportContentCalendarToPDF(businessProfile.name);
      if (!exported) {
        throw new Error('PDF export failed');
      }
    } catch (error) {
      console.error('Failed to export PDF:', error);
      // Fallback to text export
      const calendarText = `
Weekly Content Calendar - ${businessProfile.name}

${contentCalendar.map(item => `
${item.day} - ${item.platform}
Post Type: ${item.postType}
Best Time: ${item.bestTime}
Goal: ${item.goal}
Caption: ${item.caption}
Hashtags: ${item.hashtags.join(' ')}
---
`).join('\n')}
      `.trim();

      const blob = new Blob([calendarText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${businessProfile.name.replace(/\s+/g, '_')}_Content_Calendar.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden flex items-center justify-center">
        <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
        <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
        
        <div className="relative z-10 text-center">
          <Calendar className="w-16 h-16 text-blue-400 mx-auto mb-6 animate-pulse" />
          <h2 className="text-3xl font-bold text-white mb-4">Creating Your Content Calendar</h2>
          <p className="text-gray-300 mb-8">AI is generating personalized content for your business...</p>
          
          <div className="flex items-center justify-center space-x-2">
            <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden">
      {/* Floating gradient orbs */}
      <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
      <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-blue-400 mr-2" />
            <h1 className="text-4xl font-bold gradient-text">Weekly Content Planner</h1>
          </div>
          <p className="text-gray-300 text-lg mb-6">
            Your AI-generated 7-day content calendar
          </p>
          
          <div className="flex justify-center space-x-4">
            <button
              onClick={generateCalendar}
              className="premium-button flex items-center space-x-2"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Regenerate</span>
            </button>
            <button
              onClick={exportCalendar}
              className="premium-button flex items-center space-x-2"
            >
              <Download className="w-5 h-5" />
              <span>Export Calendar</span>
            </button>
          </div>
        </div>

        {/* Content Calendar Grid */}
        <div id="content-calendar-content" className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {contentCalendar.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`premium-card cursor-pointer transition-all duration-300 ${
                  selectedDay === item.day ? 'ring-2 ring-blue-500 shadow-glow' : ''
                }`}
                onClick={() => setSelectedDay(selectedDay === item.day ? null : item.day)}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white">{item.day}</h3>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getPlatformColor(item.platform)}`}>
                    <div className="flex items-center space-x-1">
                      {getPlatformIcon(item.platform)}
                      <span>{item.platform}</span>
                    </div>
                  </div>
                </div>

                {/* Post Type and Goal */}
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`px-3 py-1 rounded-lg text-sm font-medium border ${getPlatformColor(item.platform)}`}>
                    <div className="flex items-center space-x-1">
                      {getPostTypeIcon(item.postType)}
                      <span>{item.postType}</span>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-lg text-sm font-medium border ${getGoalColor(item.goal)}`}>
                    <div className="flex items-center space-x-1">
                      <Target className="w-4 h-4" />
                      <span>{item.goal}</span>
                    </div>
                  </div>
                </div>

                {/* Best Time */}
                <div className="flex items-center space-x-2 mb-4 text-gray-300">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{item.bestTime}</span>
                </div>

                {/* Festival Badge */}
                {item.festival && (
                  <div className="mb-4">
                    <span className="px-3 py-1 bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-300 border border-orange-500/30 rounded-full text-sm font-medium">
                      🎉 {item.festival}
                    </span>
                  </div>
                )}

                {/* Caption */}
                <div className="mb-4">
                  <p className="text-gray-300 text-sm line-clamp-3">
                    {item.caption}
                  </p>
                </div>

                {/* Hashtags */}
                <div className="flex flex-wrap gap-2">
                  {item.hashtags.slice(0, 3).map((hashtag, index) => (
                    <span key={index} className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded">
                      {hashtag}
                    </span>
                  ))}
                  {item.hashtags.length > 3 && (
                    <span className="text-xs text-gray-400 px-2 py-1">
                      +{item.hashtags.length - 3} more
                    </span>
                  )}
                </div>

                {/* Expanded View */}
                <AnimatePresence>
                  {selectedDay === item.day && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 pt-4 border-t border-white/10"
                    >
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-white font-semibold mb-2">Full Caption:</h4>
                          <p className="text-gray-300 text-sm">{item.caption}</p>
                        </div>
                        <div>
                          <h4 className="text-white font-semibold mb-2">All Hashtags:</h4>
                          <div className="flex flex-wrap gap-2">
                            {item.hashtags.map((hashtag, index) => (
                              <span key={index} className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded">
                                {hashtag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Tips Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="mt-16"
        >
          <div className="premium-card max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-6">Content Calendar Tips</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-blue-400">Best Practices</h4>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start space-x-2">
                    <span className="text-green-400 mt-1">•</span>
                    <span>Post consistently at recommended times for maximum engagement</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-green-400 mt-1">•</span>
                    <span>Mix different post types to keep your audience engaged</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-green-400 mt-1">•</span>
                    <span>Use platform-specific features like Reels and Stories</span>
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-purple-400">AI Insights</h4>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start space-x-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>Content is optimized for your target audience preferences</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>Hashtags are selected based on trending topics in your industry</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>Posting times align with when your audience is most active</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
