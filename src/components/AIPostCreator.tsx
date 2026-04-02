'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Copy, 
  CheckCircle, 
  RefreshCw, 
  Download, 
  Image as ImageIcon,
  Send,
  Calendar,
  Settings,
  Lightbulb,
  Camera,
  AlertCircle,
  Clock,
  Edit3,
  Palette,
  Wand2,
  Smartphone,
  Share2,
  ChevronRight,
  Zap,
  Heart,
  Eye,
  Hash,
  Type,
  ArrowRight,
  X,
  Check,
  LayoutGrid,
  MessageSquare
} from 'lucide-react';
import MobileBridge from '@/components/MobileBridge';
import type { AIPostCreator, InstagramAccount, ImageGenerationOptions, PostSuggestion } from '@/types';
import { 
  generatePostCaption, 
  generatePostImage, 
  generatePostSuggestions 
} from '@/lib/ai';
import { 
  postToInstagram, 
  getInstagramAuthUrl, 
  getActiveInstagramAccount,
  saveInstagramAccount,
  getInstagramUserInfo
} from '@/lib/instagram';

interface AIPostCreatorProps {
  businessProfile?: any;
}

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional', icon: '💼', desc: 'Business-ready' },
  { value: 'casual', label: 'Casual', icon: '😊', desc: 'Friendly vibe' },
  { value: 'energetic', label: 'Energetic', icon: '⚡', desc: 'High energy' },
  { value: 'luxury', label: 'Luxury', icon: '✨', desc: 'Premium feel' },
  { value: 'minimalist', label: 'Minimalist', icon: '🎯', desc: 'Clean & simple' }
];

const IMAGE_STYLES: { value: ImageGenerationOptions['style']; label: string; icon: string }[] = [
  { value: 'realistic', label: 'Realistic', icon: '📸' },
  { value: 'artistic', label: 'Artistic', icon: '🎨' },
  { value: 'minimalist', label: 'Minimal', icon: '◻️' },
  { value: 'vibrant', label: 'Vibrant', icon: '🌈' },
  { value: 'professional', label: 'Pro', icon: '💎' },
];

// Floating particle component
function FloatingParticle({ delay, x, y }: { delay: number; x: number; y: number }) {
  return (
    <motion.div
      className="absolute w-1 h-1 rounded-full bg-purple-400/30"
      initial={{ opacity: 0, x, y }}
      animate={{
        opacity: [0, 0.6, 0],
        y: [y, y - 80],
        x: [x, x + (Math.random() - 0.5) * 40],
      }}
      transition={{
        duration: 4,
        delay,
        repeat: Infinity,
        ease: 'easeOut',
      }}
    />
  );
}

export default function AIPostCreator({ businessProfile }: AIPostCreatorProps) {
  const [content, setContent] = useState('');
  const [selectedTone, setSelectedTone] = useState('professional');
  const [selectedStyle, setSelectedStyle] = useState<ImageGenerationOptions['style']>('professional');
  const [currentPost, setCurrentPost] = useState<AIPostCreator | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [suggestions, setSuggestions] = useState<PostSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [instagramAccount, setInstagramAccount] = useState<InstagramAccount | null>(null);
  const [copied, setCopied] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [showSchedule, setShowSchedule] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedCaption, setEditedCaption] = useState('');
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [showMobileBridge, setShowMobileBridge] = useState(false);
  const [activeSection, setActiveSection] = useState<'tone' | 'style'>('tone');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const account = getActiveInstagramAccount();
    setInstagramAccount(account);
  }, []);

  const generatePost = async () => {
    if (!content.trim()) return;
    
    setIsGenerating(true);
    try {
      let captionData = {
        caption: `✨ ${content} — Discover something amazing today!`,
        hashtags: ['#business', '#trending', '#quality', '#india', '#growth'],
        cta: 'Check it out now!'
      };
      try {
        captionData = await generatePostCaption(content, selectedTone);
      } catch (captionError) {
        console.warn('Caption generation failed, using fallback:', captionError);
      }
      
      let imageData = {
        imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(content)}`,
        imagePrompt: content
      };
      try {
        const imgResult = await generatePostImage(content, {
          style: selectedStyle,
          aspectRatio: '1:1',
          quality: 'high'
        });
        if (imgResult?.imageUrl) imageData = imgResult;
      } catch (imageError) {
        console.warn('Image generation failed, using direct URL:', imageError);
      }

      const newPost: AIPostCreator = {
        id: Date.now().toString(),
        content,
        caption: captionData.caption,
        hashtags: captionData.hashtags,
        cta: captionData.cta,
        imageUrl: imageData.imageUrl,
        imagePrompt: imageData.imagePrompt,
        tone: selectedTone,
        status: 'generated',
        createdAt: new Date()
      };

      setCurrentPost(newPost);
      setEditedCaption(newPost.caption);
      setImageStatus('loading');
      
      try {
        const postSuggestions = await generatePostSuggestions(newPost);
        setSuggestions(postSuggestions);
      } catch (sugError) {
        console.warn('Suggestions failed:', sugError);
        setSuggestions([]);
      }
    } catch (error) {
      console.error('Error generating post:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInstagramConnect = () => {
    const authUrl = getInstagramAuthUrl();
    window.open(authUrl, '_blank', 'width=600,height=600');
  };

  const handlePostToInstagram = async () => {
    if (!currentPost || !instagramAccount) return;
    
    setIsPosting(true);
    try {
      const result = await postToInstagram(
        instagramAccount.accessToken,
        currentPost.imageUrl!,
        `${currentPost.caption}\n\n${currentPost.hashtags.join(' ')}\n\n${currentPost.cta}`
      );

      setCurrentPost({
        ...currentPost,
        status: 'posted',
        postedAt: new Date(),
        instagramPostId: result.id
      });
    } catch (error) {
      console.error('Error posting to Instagram:', error);
    } finally {
      setIsPosting(false);
    }
  };

  const handleSchedulePost = () => {
    if (!currentPost || !scheduledDate) return;
    
    setCurrentPost({
      ...currentPost,
      status: 'scheduled',
      scheduledFor: new Date(scheduledDate)
    });
    setShowSchedule(false);
  };

  const applySuggestion = (suggestion: PostSuggestion) => {
    if (!currentPost) return;

    switch (suggestion.type) {
      case 'improve_caption':
        setEditedCaption(suggestion.action);
        setEditMode(true);
        break;
      case 'add_emojis':
        setEditedCaption(prev => prev + ' ' + suggestion.action);
        setEditMode(true);
        break;
      case 'modify_hashtags':
        setCurrentPost({
          ...currentPost,
          hashtags: suggestion.action.split(' ').filter(tag => tag.startsWith('#'))
        });
        break;
      case 'change_tone':
        const newTone = suggestion.action.toLowerCase();
        setSelectedTone(newTone);
        regenerateWithNewTone(newTone);
        break;
    }
  };

  const regenerateWithNewTone = async (newTone: string) => {
    if (!currentPost) return;
    
    setIsGenerating(true);
    try {
      const captionData = await generatePostCaption(currentPost.content, newTone);
      
      setCurrentPost({
        ...currentPost,
        caption: captionData.caption,
        hashtags: captionData.hashtags,
        cta: captionData.cta,
        tone: newTone
      });
      setEditedCaption(captionData.caption);
    } catch (error) {
      console.error('Error regenerating with new tone:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const regenerateImage = async () => {
    if (!currentPost) return;
    
    setIsGenerating(true);
    setImageStatus('loading');
    try {
      const imageData = await generatePostImage(currentPost.content, {
        style: selectedStyle,
        aspectRatio: '1:1',
        quality: 'high'
      });

      setCurrentPost({
        ...currentPost,
        imageUrl: imageData.imageUrl,
        imagePrompt: imageData.imagePrompt
      });
    } catch (error) {
      console.error('Error regenerating image:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const saveEditedCaption = () => {
    if (!currentPost) return;
    
    setCurrentPost({
      ...currentPost,
      caption: editedCaption
    });
    setEditMode(false);
  };

  const copyToClipboard = () => {
    if (!currentPost) return;
    
    const fullCaption = `${currentPost.caption}\n\n${currentPost.hashtags.join(' ')}\n\n${currentPost.cta}`;
    navigator.clipboard.writeText(fullCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const charCount = content.length;

  return (
    <>
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/8 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/8 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] bg-pink-600/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '4s' }} />
        
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Floating particles */}
        {[...Array(8)].map((_, i) => (
          <FloatingParticle 
            key={i} 
            delay={i * 0.8} 
            x={100 + i * 150} 
            y={200 + (i % 3) * 200} 
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Premium Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-full px-5 py-2 mb-5">
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Wand2 className="w-4 h-4 text-purple-400" />
            </motion.div>
            <span className="text-sm font-medium bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
              AI-Powered Post Creator
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-3">
            <span className="bg-gradient-to-r from-white via-purple-100 to-white bg-clip-text text-transparent">
              Create Stunning
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
              Social Media Posts
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Describe your idea and let AI craft the perfect caption, hashtags, and visuals
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* ═══════════════ LEFT: Input Panel ═══════════════ */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 space-y-6"
          >
            {/* Content Input Card */}
            <div className="group relative">
              <div className="absolute -inset-[1px] bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
              <div className="relative bg-[#12122a]/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-6 hover:border-purple-500/20 transition-colors duration-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-purple-400" />
                    </div>
                    <h3 className="text-white font-semibold">Your Idea</h3>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full transition-colors ${
                    charCount > 0 ? 'bg-purple-500/20 text-purple-300' : 'bg-white/5 text-gray-500'
                  }`}>
                    {charCount}/500
                  </span>
                </div>
                
                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value.slice(0, 500))}
                    placeholder="✨ Describe your product, promotion, or idea..."
                    maxLength={500}
                    className="w-full h-36 px-4 py-4 bg-white/[0.03] border border-white/[0.06] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/40 focus:ring-2 focus:ring-purple-500/10 resize-none transition-all duration-300 text-[15px] leading-relaxed"
                  />
                  {/* Typing indicator glow */}
                  {content.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute bottom-3 right-3 flex items-center gap-1.5 text-xs text-purple-400/60"
                    >
                      <Zap className="w-3 h-3" />
                      Ready to generate
                    </motion.div>
                  )}
                </div>
              </div>
            </div>

            {/* Tone & Style Selector — Tabbed Card */}
            <div className="group relative">
              <div className="absolute -inset-[1px] bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
              <div className="relative bg-[#12122a]/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-6 hover:border-purple-500/20 transition-colors duration-500">
                {/* Tab Switcher */}
                <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl p-1 mb-5">
                  <button
                    onClick={() => setActiveSection('tone')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                      activeSection === 'tone'
                        ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white shadow-sm border border-purple-500/20'
                        : 'text-gray-400 hover:text-gray-300'
                    }`}
                  >
                    <Type className="w-4 h-4" />
                    Tone
                  </button>
                  <button
                    onClick={() => setActiveSection('style')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                      activeSection === 'style'
                        ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-white shadow-sm border border-blue-500/20'
                        : 'text-gray-400 hover:text-gray-300'
                    }`}
                  >
                    <Palette className="w-4 h-4" />
                    Image Style
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {activeSection === 'tone' ? (
                    <motion.div
                      key="tone"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-2"
                    >
                      {TONE_OPTIONS.map((tone) => (
                        <button
                          key={tone.value}
                          onClick={() => setSelectedTone(tone.value)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group/tone ${
                            selectedTone === tone.value
                              ? 'bg-gradient-to-r from-purple-500/15 to-pink-500/15 border border-purple-500/30 shadow-lg shadow-purple-500/5'
                              : 'bg-white/[0.02] border border-transparent hover:bg-white/[0.04] hover:border-white/[0.06]'
                          }`}
                        >
                          <span className="text-xl">{tone.icon}</span>
                          <div className="flex-1 text-left">
                            <div className={`text-sm font-medium ${
                              selectedTone === tone.value ? 'text-white' : 'text-gray-300'
                            }`}>{tone.label}</div>
                            <div className="text-xs text-gray-500">{tone.desc}</div>
                          </div>
                          {selectedTone === tone.value && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center"
                            >
                              <Check className="w-3 h-3 text-white" />
                            </motion.div>
                          )}
                        </button>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="style"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-3 gap-2"
                    >
                      {IMAGE_STYLES.map((style) => (
                        <button
                          key={style.value}
                          onClick={() => setSelectedStyle(style.value)}
                          className={`flex flex-col items-center gap-2 px-3 py-4 rounded-xl transition-all duration-300 ${
                            selectedStyle === style.value
                              ? 'bg-gradient-to-b from-blue-500/15 to-cyan-500/15 border border-blue-500/30 shadow-lg shadow-blue-500/5'
                              : 'bg-white/[0.02] border border-transparent hover:bg-white/[0.04] hover:border-white/[0.06]'
                          }`}
                        >
                          <span className="text-2xl">{style.icon}</span>
                          <span className={`text-xs font-medium ${
                            selectedStyle === style.value ? 'text-white' : 'text-gray-400'
                          }`}>{style.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Generate Button */}
            <motion.button
              whileHover={{ scale: 1.01, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={generatePost}
              disabled={!content.trim() || isGenerating}
              className="w-full relative group overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-2xl" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500" />
              <div className="relative flex items-center justify-center gap-3 py-4 px-6 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed">
                {isGenerating ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <RefreshCw className="w-5 h-5 text-white" />
                    </motion.div>
                    <span className="text-white font-bold text-lg">Creating Magic...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-white" />
                    <span className="text-white font-bold text-lg">Generate Post</span>
                    <ArrowRight className="w-4 h-4 text-white/60 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </div>
            </motion.button>

            {/* AI Suggestions Panel */}
            {suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#12122a]/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-5"
              >
                <button
                  onClick={() => setShowSuggestions(!showSuggestions)}
                  className="w-full flex items-center justify-between mb-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
                      <Lightbulb className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-white font-semibold text-sm">AI Suggestions</h3>
                      <p className="text-gray-500 text-xs">{suggestions.length} improvements available</p>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: showSuggestions ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2 overflow-hidden"
                    >
                      {suggestions.map((suggestion, index) => (
                        <motion.button
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.08 }}
                          whileHover={{ scale: 1.01 }}
                          onClick={() => applySuggestion(suggestion)}
                          className="w-full text-left p-3.5 bg-white/[0.03] rounded-xl hover:bg-white/[0.06] border border-transparent hover:border-yellow-500/20 transition-all duration-300 group/sug"
                        >
                          <p className="text-white text-sm font-medium mb-0.5 group-hover/sug:text-yellow-200 transition-colors">
                            {suggestion.description}
                          </p>
                          <p className="text-gray-500 text-xs line-clamp-1">
                            {suggestion.action}
                          </p>
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>

          {/* ═══════════════ RIGHT: Preview Panel ═══════════════ */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-7 space-y-6"
          >
            {currentPost ? (
              <>
                {/* Instagram Phone Mockup */}
                <div className="group relative">
                  <div className="absolute -inset-[1px] bg-gradient-to-b from-purple-500/20 via-pink-500/10 to-transparent rounded-3xl opacity-60 blur-sm" />
                  <div className="relative bg-[#12122a]/80 backdrop-blur-xl rounded-3xl border border-white/[0.06] overflow-hidden">
                    {/* Instagram-style header */}
                    <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06]">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 p-[2px]">
                        <div className="w-full h-full rounded-full bg-[#12122a] flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            {(businessProfile?.name || 'MB')[0]}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm font-semibold">{businessProfile?.name || 'marketmitra.ai'}</p>
                        <p className="text-gray-500 text-xs">Sponsored</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-green-400 text-xs font-medium">Live Preview</span>
                      </div>
                    </div>

                    {/* Image Section */}
                    <div className="aspect-square relative bg-gradient-to-br from-[#1a1a3a] to-[#0d0d20] overflow-hidden">
                      {/* Loading overlay */}
                      <AnimatePresence>
                        {imageStatus !== 'loaded' && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 flex items-center justify-center z-10 bg-gradient-to-br from-purple-900/20 to-blue-900/20 backdrop-blur-sm"
                          >
                            {imageStatus === 'loading' ? (
                              <div className="text-center">
                                <div className="relative w-16 h-16 mx-auto mb-4">
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                    className="absolute inset-0 rounded-full border-2 border-purple-500/30 border-t-purple-400"
                                  />
                                  <div className="absolute inset-2 rounded-full bg-purple-500/10 flex items-center justify-center">
                                    <ImageIcon className="w-5 h-5 text-purple-400" />
                                  </div>
                                </div>
                                <p className="text-purple-300 text-sm font-medium">AI Generating Image...</p>
                                <p className="text-gray-500 text-xs mt-1">This may take 10-20 seconds</p>
                              </div>
                            ) : (
                              <div className="text-center">
                                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3">
                                  <span className="text-3xl">🎨</span>
                                </div>
                                <p className="text-gray-300 text-sm font-medium">Preview unavailable</p>
                                <p className="text-gray-500 text-xs mt-1">Content is ready to share!</p>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Actual Image */}
                      {currentPost.imageUrl && imageStatus !== 'error' && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={currentPost.imageUrl}
                          alt="Generated post"
                          className={`w-full h-full object-cover transition-opacity duration-500 ${imageStatus === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
                          onLoad={() => setImageStatus('loaded')}
                          onError={() => setImageStatus('error')}
                        />
                      )}

                      {/* Regenerate Image overlay button */}
                      {imageStatus === 'loaded' && (
                        <motion.button
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          onClick={regenerateImage}
                          disabled={isGenerating}
                          className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 hover:bg-black/80 transition-all border border-white/10 shadow-xl"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                          New Image
                        </motion.button>
                      )}
                    </div>

                    {/* Instagram-style engagement bar */}
                    <div className="flex items-center gap-4 px-5 py-3 border-b border-white/[0.04]">
                      <Heart className="w-6 h-6 text-gray-400 hover:text-red-400 cursor-pointer transition-colors" />
                      <MessageSquare className="w-6 h-6 text-gray-400 hover:text-white cursor-pointer transition-colors" />
                      <Send className="w-6 h-6 text-gray-400 hover:text-white cursor-pointer transition-colors" />
                      <div className="flex-1" />
                      <Download className="w-6 h-6 text-gray-400 hover:text-white cursor-pointer transition-colors" />
                    </div>

                    {/* Caption Section */}
                    <div className="px-5 py-4">
                      {editMode ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="space-y-3"
                        >
                          <textarea
                            value={editedCaption}
                            onChange={(e) => setEditedCaption(e.target.value)}
                            className="w-full h-24 px-4 py-3 bg-white/[0.03] border border-purple-500/30 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-none"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={saveEditedCaption}
                              className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg text-sm font-medium flex items-center gap-1.5 hover:bg-green-500/30 transition-colors border border-green-500/20"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setEditMode(false);
                                setEditedCaption(currentPost.caption);
                              }}
                              className="px-4 py-2 bg-white/5 text-gray-400 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <div>
                          <p className="text-white text-sm leading-relaxed mb-3">{currentPost.caption}</p>
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {currentPost.hashtags.map((tag, index) => (
                              <span key={index} className="text-blue-400 text-sm hover:text-blue-300 cursor-pointer transition-colors">
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="text-purple-300 text-sm font-semibold mb-3">{currentPost.cta}</p>
                          <button
                            onClick={() => setEditMode(true)}
                            className="text-gray-500 hover:text-purple-400 text-xs flex items-center gap-1.5 transition-colors"
                          >
                            <Edit3 className="w-3 h-3" />
                            Edit Caption
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Copy Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={copyToClipboard}
                    className={`relative py-3.5 rounded-2xl font-medium flex items-center justify-center gap-2.5 transition-all duration-300 overflow-hidden ${
                      copied
                        ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                        : 'bg-[#12122a]/80 text-white border border-white/[0.06] hover:border-purple-500/30'
                    }`}
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="text-sm">Copy Caption</span>
                      </>
                    )}
                  </motion.button>

                  {/* Regenerate Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={regenerateImage}
                    disabled={isGenerating}
                    className="py-3.5 rounded-2xl bg-[#12122a]/80 text-white border border-white/[0.06] hover:border-blue-500/30 font-medium flex items-center justify-center gap-2.5 transition-all duration-300 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                    <span className="text-sm">New Image</span>
                  </motion.button>
                </div>

                {/* Share to Instagram — Hero Button */}
                <motion.button
                  whileHover={{ scale: 1.01, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowMobileBridge(true)}
                  className="w-full relative group overflow-hidden rounded-2xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500" />
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500" />
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  <div className="relative flex items-center justify-center gap-3 py-4 px-6">
                    <Share2 className="w-5 h-5 text-white" />
                    <span className="text-white font-bold text-base">Share to Instagram</span>
                    <Smartphone className="w-4 h-4 text-white/50" />
                  </div>
                </motion.button>

                {/* Instagram Connect / Post */}
                {instagramAccount ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-green-500/10 rounded-2xl border border-green-500/20">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                          <Camera className="w-4 h-4 text-green-400" />
                        </div>
                        <div>
                          <span className="text-green-400 text-sm font-medium">@{instagramAccount.username}</span>
                          <p className="text-green-400/60 text-xs">Connected</p>
                        </div>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handlePostToInstagram}
                      disabled={isPosting || currentPost.status === 'posted'}
                      className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-2xl disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isPosting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Posting...
                        </>
                      ) : currentPost.status === 'posted' ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Posted! 🎉
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Post Directly
                        </>
                      )}
                    </motion.button>

                    <button
                      onClick={() => setShowSchedule(!showSchedule)}
                      className="w-full py-3 bg-white/[0.03] text-gray-300 rounded-2xl hover:bg-white/[0.06] flex items-center justify-center gap-2 transition-colors border border-white/[0.04]"
                    >
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">Schedule Post</span>
                    </button>
                  </div>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleInstagramConnect}
                    className="w-full py-3.5 bg-[#12122a]/80 text-white border border-white/[0.06] hover:border-purple-500/30 font-medium rounded-2xl flex items-center justify-center gap-2.5 transition-all"
                  >
                    <Camera className="w-4 h-4 text-purple-400" />
                    <span className="text-sm">Connect Instagram Account</span>
                  </motion.button>
                )}

                {/* Schedule Section */}
                <AnimatePresence>
                  {showSchedule && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-[#12122a]/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-5 space-y-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-purple-400" />
                          <span className="text-white text-sm font-medium">Schedule for later</span>
                        </div>
                        <input
                          type="datetime-local"
                          value={scheduledDate}
                          onChange={(e) => setScheduledDate(e.target.value)}
                          className="w-full px-4 py-3 bg-white/[0.03] border border-white/[0.06] rounded-xl text-white focus:outline-none focus:border-purple-500/40 [color-scheme:dark]"
                        />
                        <button
                          onClick={handleSchedulePost}
                          disabled={!scheduledDate}
                          className="w-full py-3 bg-purple-500/20 text-purple-300 rounded-xl hover:bg-purple-500/30 disabled:opacity-50 font-medium transition-colors border border-purple-500/20"
                        >
                          Confirm Schedule
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              /* ═══════════════ Empty State ═══════════════ */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative"
              >
                <div className="bg-[#12122a]/60 backdrop-blur-xl rounded-3xl border border-white/[0.06] p-12 lg:p-16 text-center">
                  {/* Animated icon */}
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="mb-8"
                  >
                    <div className="w-24 h-24 mx-auto relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-3xl rotate-6" />
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-3xl -rotate-6" />
                      <div className="relative w-full h-full bg-[#1a1a3a] rounded-3xl flex items-center justify-center border border-white/[0.06]">
                        <Sparkles className="w-10 h-10 text-purple-400" />
                      </div>
                    </div>
                  </motion.div>
                  
                  <h3 className="text-2xl font-bold text-white mb-3">Ready to Create?</h3>
                  <p className="text-gray-400 max-w-sm mx-auto leading-relaxed">
                    Describe your idea on the left panel — AI will generate a stunning post with caption, hashtags, and image
                  </p>
                  
                  {/* Feature highlights */}
                  <div className="mt-10 grid grid-cols-3 gap-4">
                    {[
                      { icon: Type, label: 'Smart Captions', color: 'from-purple-500/20 to-purple-500/5' },
                      { icon: ImageIcon, label: 'AI Images', color: 'from-pink-500/20 to-pink-500/5' },
                      { icon: Hash, label: 'Auto Hashtags', color: 'from-blue-500/20 to-blue-500/5' },
                    ].map((feature, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                        className={`bg-gradient-to-b ${feature.color} rounded-2xl p-4 border border-white/[0.04]`}
                      >
                        <feature.icon className="w-5 h-5 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-400 text-xs font-medium">{feature.label}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>

    {/* Mobile Bridge Modal */}
    {currentPost && (
      <MobileBridge
        isOpen={showMobileBridge}
        onClose={() => setShowMobileBridge(false)}
        post={{
          caption: currentPost.caption,
          hashtags: currentPost.hashtags,
          cta: currentPost.cta,
          imageUrl: currentPost.imageUrl || '',
          businessName: businessProfile?.name || 'My Business',
        }}
      />
    )}
    </>
  );
}
