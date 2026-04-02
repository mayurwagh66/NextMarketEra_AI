'use client';

import { useState, useEffect, use } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  CheckCircle,
  Share2,
  Download,
  Smartphone,
  Sparkles,
  Clock,
  AlertCircle,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';

interface SharedPost {
  id: string;
  caption: string;
  hashtags: string[];
  cta: string;
  imageUrl: string;
  businessName: string;
  createdAt: number;
  expiresAt: number;
}

export default function MobileSharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [post, setPost] = useState<SharedPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [captionCopied, setCaptionCopied] = useState(false);
  const [hashtagsCopied, setHashtagsCopied] = useState(false);
  const [fullCopied, setFullCopied] = useState(false);
  const [imageDownloaded, setImageDownloaded] = useState(false);
  const [step, setStep] = useState(1);
  const [showShareSuccess, setShowShareSuccess] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const res = await fetch(`/api/share-post?id=${id}`);
      const data = await res.json();

      if (data.success) {
        setPost(data.post);
      } else {
        setError(data.error || 'Post not found');
      }
    } catch {
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const copyCaption = async () => {
    if (!post) return;
    const fullCaption = `${post.caption}\n\n${post.hashtags.join(' ')}\n\n${post.cta}`;
    await navigator.clipboard.writeText(fullCaption);
    setCaptionCopied(true);
    setStep(2);
    setTimeout(() => setCaptionCopied(false), 3000);
  };

  const copyHashtags = async () => {
    if (!post) return;
    await navigator.clipboard.writeText(post.hashtags.join(' '));
    setHashtagsCopied(true);
    setTimeout(() => setHashtagsCopied(false), 3000);
  };

  const copyFullCaption = async () => {
    if (!post) return;
    const text = `${post.caption}\n\n${post.hashtags.join(' ')}\n\n${post.cta}`;
    await navigator.clipboard.writeText(text);
    setFullCopied(true);
    setStep(2);
    setTimeout(() => setFullCopied(false), 3000);
  };

  const downloadImage = async () => {
    if (!post?.imageUrl) return;
    try {
      const response = await fetch(post.imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `post-${post.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setImageDownloaded(true);
      setStep(3);
    } catch {
      // Fallback: open image directly
      window.open(post.imageUrl, '_blank');
      setImageDownloaded(true);
      setStep(3);
    }
  };

  const shareViaWebShare = async () => {
    if (!post) return;

    const shareText = `${post.caption}\n\n${post.hashtags.join(' ')}\n\n${post.cta}`;

    // Try sharing with image blob
    if (navigator.share) {
      try {
        // Try fetching image as file for native share
        let shareData: ShareData = {
          title: `Post by ${post.businessName}`,
          text: shareText,
        };

        try {
          const response = await fetch(post.imageUrl);
          const blob = await response.blob();
          const file = new File([blob], `post-${post.id}.png`, { type: blob.type });

          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            shareData.files = [file];
          }
        } catch {
          // If image fetch fails, share without image
        }

        await navigator.share(shareData);
        setShowShareSuccess(true);
        setTimeout(() => setShowShareSuccess(false), 3000);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('Share failed:', err);
        }
      }
    }
  };

  const openInstagram = () => {
    // Try deep link to Instagram
    window.open('instagram://app', '_blank');
    // Fallback to web after short delay
    setTimeout(() => {
      window.open('https://www.instagram.com/', '_blank');
    }, 1500);
  };

  const getTimeRemaining = () => {
    if (!post) return '';
    const remaining = post.expiresAt - Date.now();
    if (remaining <= 0) return 'Expired';
    const mins = Math.floor(remaining / 60000);
    if (mins < 1) return 'Less than 1 min';
    return `${mins} min`;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/30 to-blue-900/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-12 h-12 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white font-medium">Loading your post...</p>
        </motion.div>
      </div>
    );
  }

  // Error state
  if (error || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/30 to-blue-900/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-sm"
        >
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Post Not Found</h2>
          <p className="text-gray-400 mb-4">
            {error || 'This share link may have expired or is invalid.'}
          </p>
          <p className="text-gray-500 text-sm">
            Share links expire after 30 minutes. Generate a new one from the desktop app.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-blue-900/20">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black/60 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span className="font-bold text-white text-sm">NextMarketEra AI</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-400 text-xs bg-white/5 px-2.5 py-1 rounded-full">
            <Clock className="w-3 h-3" />
            <span>{getTimeRemaining()}</span>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 bg-purple-500/20 text-purple-300 px-4 py-1.5 rounded-full text-sm font-medium mb-3">
            <Smartphone className="w-4 h-4" />
            Mobile Bridge
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Ready to Post!</h1>
          <p className="text-gray-400 text-sm">Share this content to Instagram from your phone</p>
        </motion.div>

        {/* Step Progress */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-2"
        >
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  step >= s
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-white/10 text-gray-500'
                }`}
              >
                {step > s ? '✓' : s}
              </div>
              {s < 3 && (
                <div
                  className={`w-12 h-0.5 rounded-full transition-all duration-300 ${
                    step > s ? 'bg-purple-500' : 'bg-white/10'
                  }`}
                />
              )}
            </div>
          ))}
        </motion.div>
        <div className="flex justify-center gap-6 text-[10px] text-gray-500 -mt-1">
          <span>Copy</span>
          <span className="ml-2">Save</span>
          <span className="ml-1">Share</span>
        </div>

        {/* Image Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl overflow-hidden border border-white/10 bg-black/30 backdrop-blur-md"
        >
          <div className="aspect-square relative bg-gradient-to-br from-purple-900/30 to-blue-900/30">
            <img
              src={post.imageUrl}
              alt="Post image"
              className="w-full h-full object-cover"
              crossOrigin="anonymous"
            />
            {/* Overlay badge */}
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3 text-purple-400" />
              <span className="text-white text-xs font-medium">AI Generated</span>
            </div>
          </div>

          {/* Caption section */}
          <div className="p-4 space-y-3">
            <p className="text-white text-sm leading-relaxed">{post.caption}</p>
            <div className="flex flex-wrap gap-1">
              {post.hashtags.map((tag, i) => (
                <span key={i} className="text-blue-400 text-xs">
                  {tag}
                </span>
              ))}
            </div>
            {post.cta && (
              <p className="text-purple-300 text-sm font-medium">{post.cta}</p>
            )}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          {/* Step 1: Copy Caption */}
          <button
            onClick={copyFullCaption}
            className={`w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 transition-all duration-300 ${
              fullCopied
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/20 active:scale-[0.98]'
            }`}
          >
            {fullCopied ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Caption Copied to Clipboard!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Copy Full Caption
              </>
            )}
          </button>

          {/* Step 2: Download Image */}
          <button
            onClick={downloadImage}
            className={`w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 transition-all duration-300 ${
              imageDownloaded
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-white/10 text-white border border-white/10 hover:bg-white/15 active:scale-[0.98]'
            }`}
          >
            {imageDownloaded ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Image Saved!
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Save Image to Phone
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-gray-500 text-xs uppercase tracking-wider">Share to</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Step 3: Share options */}
          <div className="grid grid-cols-2 gap-3">
            {/* Web Share API */}
            {typeof navigator !== 'undefined' && !!navigator.share && (
              <button
                onClick={shareViaWebShare}
                className="col-span-2 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-transform"
              >
                <Share2 className="w-5 h-5" />
                Share via Apps
              </button>
            )}

            {/* Instagram Direct */}
            <button
              onClick={openInstagram}
              className="py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 active:scale-[0.98] transition-transform"
            >
              <ExternalLink className="w-5 h-5" />
              Instagram
            </button>

            {/* Copy hashtags separately */}
            <button
              onClick={copyHashtags}
              className={`py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-all ${
                hashtagsCopied
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-white/10 text-white border border-white/10 active:scale-[0.98]'
              }`}
            >
              {hashtagsCopied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  # Hashtags
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Quick Guide */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3"
        >
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            Quick Post Guide
          </h3>
          <div className="space-y-2.5">
            {[
              { num: '1', text: 'Tap "Copy Full Caption" above', done: step > 1 },
              { num: '2', text: 'Tap "Save Image" to download', done: step > 2 },
              { num: '3', text: 'Open Instagram → Create post', done: false },
              { num: '4', text: 'Select saved image → Paste caption', done: false },
            ].map((item) => (
              <div
                key={item.num}
                className={`flex items-center gap-3 text-sm ${
                  item.done ? 'text-green-400' : 'text-gray-400'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    item.done
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-white/10 text-gray-500'
                  }`}
                >
                  {item.done ? '✓' : item.num}
                </div>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Footer */}
        <div className="text-center pb-6 pt-2">
          <p className="text-gray-600 text-xs">
            Created with NextMarketEra AI • Post expires in {getTimeRemaining()}
          </p>
        </div>
      </div>

      {/* Share success toast */}
      <AnimatePresence>
        {showShareSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-4 right-4 z-50"
          >
            <div className="max-w-lg mx-auto bg-green-500 text-white px-6 py-4 rounded-2xl shadow-lg shadow-green-500/30 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium">Shared successfully!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
