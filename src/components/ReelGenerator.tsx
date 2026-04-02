'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Film,
  Sparkles,
  Search,
  Play,
  Pause,
  Copy,
  CheckCircle,
  TrendingUp,
  Hash,
  Flame,
  Music,
  Zap,
  Eye,
  MessageCircle,
  Download,
  RefreshCw,
  ChevronRight,
  Volume2,
  VolumeX,
  Lightbulb,
} from 'lucide-react';
import { BusinessProfile } from '@/types';
import { generateReelContent } from '@/lib/ai';
import { searchPexelsVideos, getBestVideoFile, PexelsVideo } from '@/lib/pexels';

interface ReelGeneratorProps {
  businessProfile: BusinessProfile;
}

interface ReelData {
  caption: string;
  hashtags: string[];
  viralScore: number;
  viralTips: string[];
  hookLine: string;
  ctaText: string;
  searchKeywords: string[];
  musicSuggestion: string;
  videos: PexelsVideo[];
}

export default function ReelGenerator({ businessProfile }: ReelGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reelData, setReelData] = useState<ReelData | null>(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const suggestedTopics = [
    '🍕 Behind the scenes of my business',
    '💡 5 tips for customers',
    '🎉 Festival special offer',
    '📦 Product showcase',
    '⭐ Customer testimonial story',
    '🔥 Before vs After transformation',
  ];

  const generateReel = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setError(null);
    setReelData(null);

    try {
      // Step 1: Generate AI content (caption, hashtags, viral score)
      const aiContent = await generateReelContent(topic, businessProfile.category);

      // Step 2: Fetch relevant videos from Pexels
      let videos: PexelsVideo[] = [];
      try {
        // Try multiple search keywords for better results
        const searchQueries = aiContent.searchKeywords.length > 0
          ? aiContent.searchKeywords
          : [topic.split(' ')[0], 'business'];

        for (const query of searchQueries) {
          if (videos.length >= 6) break;
          const result = await searchPexelsVideos(query, {
            perPage: 6,
            orientation: 'portrait',
          });
          const newVideos = result.videos.filter(
            v => !videos.some(existing => existing.id === v.id)
          );
          videos = [...videos, ...newVideos];
        }

        // If still no videos, try generic search
        if (videos.length === 0) {
          const fallback = await searchPexelsVideos(topic, {
            perPage: 6,
            orientation: 'portrait',
          });
          videos = fallback.videos;
        }
      } catch (pexelsError) {
        console.warn('Pexels fetch failed, continuing without videos:', pexelsError);
      }

      setReelData({
        ...aiContent,
        videos: videos.slice(0, 6),
      });
      setActiveVideoIndex(0);
      setIsPlaying(false);
    } catch (err) {
      console.error('Reel generation error:', err);
      setError('Failed to generate reel content. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const getViralScoreColor = (score: number) => {
    if (score >= 85) return 'from-green-400 to-emerald-500';
    if (score >= 70) return 'from-yellow-400 to-orange-500';
    return 'from-orange-400 to-red-500';
  };

  const getViralScoreLabel = (score: number) => {
    if (score >= 85) return '🔥 High Viral Potential';
    if (score >= 70) return '⚡ Good Potential';
    return '📈 Moderate Potential';
  };

  const activeVideo = reelData?.videos?.[activeVideoIndex];
  const activeVideoUrl = activeVideo ? getBestVideoFile(activeVideo) : '';

  return (
    <div className="p-4 md:p-8 overflow-y-auto max-h-screen scrollbar-hide">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/25">
              <Film className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">AI Reel Generator</h1>
              <p className="text-gray-400">Create viral reels with AI-powered content & stock footage</p>
            </div>
          </div>
        </motion.div>

        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-6 overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-pink-500/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative z-10">
            <label className="text-sm font-medium text-gray-300 mb-3 block">
              What's your reel about?
            </label>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && generateReel()}
                  placeholder="e.g., Restaurant food preparation behind the scenes..."
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-pink-500/50 focus:outline-none focus:ring-1 focus:ring-pink-500/30 transition-all text-lg"
                />
              </div>
              <button
                onClick={generateReel}
                disabled={isGenerating || !topic.trim()}
                className="px-8 py-4 bg-gradient-to-r from-pink-500 to-rose-600 rounded-xl text-white font-semibold hover:from-pink-600 hover:to-rose-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-pink-500/25"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Generate Reel</span>
                  </>
                )}
              </button>
            </div>

            {/* Suggested Topics */}
            <div className="flex flex-wrap gap-2 mt-4">
              {suggestedTopics.map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => setTopic(suggestion.replace(/^[^\s]+ /, ''))}
                  className="px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-full text-gray-400 hover:text-white hover:border-pink-500/30 hover:bg-pink-500/10 transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400"
          >
            {error}
          </motion.div>
        )}

        {/* Loading State */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-12"
            >
              <div className="text-center">
                <div className="flex items-center justify-center mb-6">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 animate-spin opacity-30" />
                    <Film className="absolute inset-0 m-auto w-8 h-8 text-pink-400" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Creating Your Reel...</h3>
                <p className="text-gray-400">AI is generating caption, hashtags & fetching stock clips</p>
                <div className="flex items-center justify-center gap-2 mt-6">
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {reelData && !isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* LEFT — Video Preview (Phone mockup) */}
              <div className="lg:col-span-4">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="sticky top-4"
                >
                  {/* Phone Frame */}
                  <div className="relative mx-auto" style={{ maxWidth: '320px' }}>
                    {/* Phone body */}
                    <div className="relative bg-black rounded-[2.5rem] p-2 shadow-2xl shadow-pink-500/10 border border-white/10">
                      {/* Notch */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-30" />
                      
                      {/* Screen */}
                      <div className="relative rounded-[2rem] overflow-hidden bg-gray-900" style={{ aspectRatio: '9/16' }}>
                        {activeVideoUrl ? (
                          <>
                            <video
                              ref={videoRef}
                              src={activeVideoUrl}
                              className="w-full h-full object-cover"
                              loop
                              muted={isMuted}
                              playsInline
                              poster={activeVideo?.image}
                              onClick={togglePlay}
                            />
                            {/* Video overlay UI */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
                            
                            {/* Play/Pause indicator */}
                            {!isPlaying && (
                              <button
                                onClick={togglePlay}
                                className="absolute inset-0 flex items-center justify-center z-10"
                              >
                                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                                  <Play className="w-8 h-8 text-white ml-1" />
                                </div>
                              </button>
                            )}

                            {/* Hook line overlay */}
                            <div className="absolute top-12 left-4 right-4 z-10 pointer-events-none">
                              <p className="text-white text-lg font-bold drop-shadow-lg leading-tight">
                                {reelData.hookLine}
                              </p>
                            </div>

                            {/* Bottom content overlay */}
                            <div className="absolute bottom-4 left-4 right-12 z-10 pointer-events-none">
                              <p className="text-white text-sm font-medium mb-1">
                                @{businessProfile.name.toLowerCase().replace(/\s+/g, '')}
                              </p>
                              <p className="text-white/80 text-xs line-clamp-2">
                                {reelData.caption.slice(0, 80)}...
                              </p>
                              <div className="flex items-center gap-1 mt-2">
                                <Music className="w-3 h-3 text-white/60" />
                                <p className="text-white/60 text-xs truncate">{reelData.musicSuggestion}</p>
                              </div>
                            </div>

                            {/* Right-side action buttons */}
                            <div className="absolute bottom-16 right-3 flex flex-col items-center gap-5 z-10 pointer-events-none">
                              <div className="flex flex-col items-center">
                                <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                  <Eye className="w-4 h-4 text-white" />
                                </div>
                                <span className="text-white text-[10px] mt-1">Views</span>
                              </div>
                              <div className="flex flex-col items-center">
                                <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                  <MessageCircle className="w-4 h-4 text-white" />
                                </div>
                                <span className="text-white text-[10px] mt-1">Share</span>
                              </div>
                            </div>

                            {/* Volume toggle */}
                            <button
                              onClick={toggleMute}
                              className="absolute top-12 right-3 z-20 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
                            >
                              {isMuted ? (
                                <VolumeX className="w-4 h-4 text-white/70" />
                              ) : (
                                <Volume2 className="w-4 h-4 text-white/70" />
                              )}
                            </button>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="text-center p-6">
                              <Film className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                              <p className="text-gray-500 text-sm">No videos found for this topic</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Video selector thumbnails */}
                    {reelData.videos.length > 1 && (
                      <div className="flex gap-2 mt-4 justify-center overflow-x-auto px-2">
                        {reelData.videos.map((video, idx) => (
                          <button
                            key={video.id}
                            onClick={() => {
                              setActiveVideoIndex(idx);
                              setIsPlaying(false);
                            }}
                            className={`relative flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                              idx === activeVideoIndex
                                ? 'border-pink-500 shadow-lg shadow-pink-500/30 scale-110'
                                : 'border-white/10 opacity-60 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={video.image}
                              alt={`Clip ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <Play className="w-3 h-3 text-white" />
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Pexels credit */}
                    {reelData.videos.length > 0 && (
                      <p className="text-center text-gray-600 text-[10px] mt-2">
                        Videos by{' '}
                        <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-gray-400">
                          Pexels
                        </a>
                        {activeVideo && (
                          <> • {activeVideo.user.name}</>
                        )}
                      </p>
                    )}
                  </div>
                </motion.div>
              </div>

              {/* RIGHT — AI Generated Content */}
              <div className="lg:col-span-8 space-y-5">
                {/* Viral Score */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-6 overflow-hidden relative"
                >
                  <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-pink-500/10 blur-2xl" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                          <Flame className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">Viral Score</h3>
                          <p className="text-sm text-gray-400">{getViralScoreLabel(reelData.viralScore)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-4xl font-black bg-gradient-to-r ${getViralScoreColor(reelData.viralScore)} bg-clip-text text-transparent`}>
                          {reelData.viralScore}
                        </span>
                        <span className="text-gray-500 text-lg">/100</span>
                      </div>
                    </div>

                    {/* Score Bar */}
                    <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${reelData.viralScore}%` }}
                        transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                        className={`h-full rounded-full bg-gradient-to-r ${getViralScoreColor(reelData.viralScore)}`}
                      />
                    </div>

                    {/* Viral Tips */}
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                      {reelData.viralTips.map((tip, i) => (
                        <div key={i} className="flex items-start gap-2 bg-white/5 rounded-xl p-3">
                          <Lightbulb className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                          <p className="text-gray-300 text-xs leading-relaxed">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Hook Line */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-400" />
                      <h3 className="text-sm font-bold text-white">Hook Line (First 3 Seconds)</h3>
                    </div>
                    <button
                      onClick={() => copyToClipboard(reelData.hookLine, 'hook')}
                      className="text-gray-500 hover:text-white transition-colors"
                    >
                      {copiedField === 'hook' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-white text-xl font-semibold leading-relaxed">
                    "{reelData.hookLine}"
                  </p>
                </motion.div>

                {/* Caption */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-blue-400" />
                      <h3 className="text-sm font-bold text-white">Caption</h3>
                    </div>
                    <button
                      onClick={() => copyToClipboard(
                        `${reelData.caption}\n\n${reelData.ctaText}\n\n${reelData.hashtags.join(' ')}`,
                        'caption'
                      )}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-all text-sm"
                    >
                      {copiedField === 'caption' ? (
                        <><CheckCircle className="w-3.5 h-3.5" /> Copied!</>
                      ) : (
                        <><Copy className="w-3.5 h-3.5" /> Copy All</>
                      )}
                    </button>
                  </div>
                  <p className="text-gray-200 text-base leading-relaxed whitespace-pre-line">
                    {reelData.caption}
                  </p>
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <p className="text-pink-400 font-semibold text-sm">
                      CTA: {reelData.ctaText}
                    </p>
                  </div>
                </motion.div>

                {/* Hashtags */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Hash className="w-5 h-5 text-purple-400" />
                      <h3 className="text-sm font-bold text-white">Hashtags</h3>
                      <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded-full">
                        {reelData.hashtags.length} tags
                      </span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(reelData.hashtags.join(' '), 'hashtags')}
                      className="text-gray-500 hover:text-white transition-colors"
                    >
                      {copiedField === 'hashtags' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {reelData.hashtags.map((tag, i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
                        className="px-3 py-1.5 rounded-full text-sm font-medium bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 text-purple-300 hover:border-purple-400/40 transition-all cursor-pointer"
                      >
                        {tag}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>

                {/* Music & Additional Info */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  {/* Music Suggestion */}
                  <div className="rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Music className="w-5 h-5 text-green-400" />
                      <h3 className="text-sm font-bold text-white">Music Suggestion</h3>
                    </div>
                    <p className="text-gray-300 text-sm">{reelData.musicSuggestion}</p>
                  </div>

                  {/* Quick Stats */}
                  <div className="rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="w-5 h-5 text-cyan-400" />
                      <h3 className="text-sm font-bold text-white">Reel Stats</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/5 rounded-lg p-2.5 text-center">
                        <p className="text-lg font-bold text-white">{reelData.videos.length}</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Video Clips</p>
                      </div>
                      <div className="bg-white/5 rounded-lg p-2.5 text-center">
                        <p className="text-lg font-bold text-white">{reelData.hashtags.length}</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Hashtags</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Regenerate */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="flex gap-3"
                >
                  <button
                    onClick={generateReel}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 hover:border-pink-500/30 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Regenerate Content</span>
                  </button>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `Hook: ${reelData.hookLine}\n\nCaption:\n${reelData.caption}\n\nCTA: ${reelData.ctaText}\n\nHashtags:\n${reelData.hashtags.join(' ')}\n\nMusic: ${reelData.musicSuggestion}\n\nViral Score: ${reelData.viralScore}/100`,
                        'all'
                      )
                    }
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-600 rounded-xl text-white font-semibold hover:from-pink-600 hover:to-rose-700 transition-all shadow-lg shadow-pink-500/20"
                  >
                    {copiedField === 'all' ? (
                      <><CheckCircle className="w-4 h-4" /> Copied!</>
                    ) : (
                      <><Download className="w-4 h-4" /> Export All</>
                    )}
                  </button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
