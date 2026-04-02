'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Smartphone,
  CheckCircle,
  Copy,
  RefreshCw,
  Sparkles,
  Share2,
  Download,
  ExternalLink,
  Image as ImageIcon,
  ArrowRight,
} from 'lucide-react';

interface MobileBridgeProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    caption: string;
    hashtags: string[];
    cta: string;
    imageUrl: string;
    businessName?: string;
  };
}

type ShareStep = 'preparing' | 'ready' | 'sharing' | 'done' | 'error';

export default function MobileBridge({ isOpen, onClose, post }: MobileBridgeProps) {
  const [step, setStep] = useState<ShareStep>('preparing');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [shareSupported, setShareSupported] = useState(false);
  const [shareWithFilesSupported, setShareWithFilesSupported] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Build the full caption text
  const fullCaption = `${post.caption}\n\n${post.hashtags.join(' ')}\n\n${post.cta}`;

  // Check Web Share API support
  useEffect(() => {
    setShareSupported(typeof navigator !== 'undefined' && !!navigator.share);
    // File sharing check needs to be deferred
    if (typeof navigator !== 'undefined' && navigator.canShare) {
      try {
        const testFile = new File(['test'], 'test.png', { type: 'image/png' });
        setShareWithFilesSupported(navigator.canShare({ files: [testFile] }));
      } catch {
        setShareWithFilesSupported(false);
      }
    }
  }, []);

  // Prepare the image when modal opens
  const prepareImage = useCallback(async () => {
    setStep('preparing');
    setError('');

    try {
      // Fetch the image and convert to blob
      const response = await fetch(post.imageUrl);
      if (!response.ok) throw new Error('Failed to fetch image');
      
      const blob = await response.blob();
      setImageBlob(blob);
      setImagePreviewUrl(URL.createObjectURL(blob));
      setStep('ready');
    } catch (err) {
      console.error('Image preparation failed:', err);
      // Even if image fetch fails, we can still share text
      setStep('ready');
    }
  }, [post.imageUrl]);

  useEffect(() => {
    if (isOpen) {
      prepareImage();
    }
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
      setImageBlob(null);
      setImagePreviewUrl('');
      setStep('preparing');
      setCopied(false);
    };
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Copy caption to clipboard
  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(fullCaption);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = fullCaption;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  // Download image to device
  const downloadImage = async () => {
    if (!imageBlob && !post.imageUrl) return;

    try {
      const url = imageBlob ? URL.createObjectURL(imageBlob) : post.imageUrl;
      const a = document.createElement('a');
      a.href = url;
      a.download = `marketmitra-${post.businessName || 'post'}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (imageBlob) URL.revokeObjectURL(url);
    } catch {
      // Fallback: open in new tab
      window.open(post.imageUrl, '_blank');
    }
  };

  // Share directly via Web Share API (includes image if supported)
  const shareToInstagram = async () => {
    setStep('sharing');

    try {
      // First, copy caption to clipboard so user can paste it in Instagram
      await copyCaption();

      if (shareSupported) {
        const shareData: ShareData = {
          title: `Post by ${post.businessName || 'MarketMitra'}`,
          text: fullCaption,
        };

        // Try to include the image file in the share
        if (imageBlob && shareWithFilesSupported) {
          const fileName = `marketmitra-${Date.now()}.png`;
          const file = new File([imageBlob], fileName, { type: imageBlob.type || 'image/png' });
          
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            shareData.files = [file];
          }
        }

        await navigator.share(shareData);
        setStep('done');
      } else {
        // Fallback: Download image + open Instagram
        await downloadImage();
        
        // Try deep link first, then web fallback
        window.location.href = 'instagram://app';
        setTimeout(() => {
          window.open('https://www.instagram.com/', '_blank');
        }, 1500);
        
        setStep('done');
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        // User cancelled the share — not an error
        setStep('ready');
      } else {
        console.error('Share failed:', err);
        setError('Share failed. Try copying the caption and opening Instagram manually.');
        setStep('error');
      }
    }
  };

  // Share text only (no image)
  const shareTextOnly = async () => {
    try {
      await copyCaption();
      
      if (shareSupported) {
        await navigator.share({
          title: `Post by ${post.businessName || 'MarketMitra'}`,
          text: fullCaption,
        });
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.error('Text share failed:', err);
      }
    }
  };

  // Open Instagram directly
  const openInstagram = () => {
    // Try Instagram deep link
    window.location.href = 'instagram://app';
    // Fallback to web after delay
    setTimeout(() => {
      window.open('https://www.instagram.com/', '_blank');
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <>
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto"
        >
          <div className="bg-gradient-to-b from-gray-900 to-gray-950 rounded-3xl border border-white/10 overflow-hidden shadow-2xl shadow-purple-500/10">
            {/* Header */}
            <div className="relative p-6 pb-4">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-transparent to-pink-600/10" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white transition-all z-10"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="relative flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <Share2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Share to Instagram</h2>
                  <p className="text-gray-400 text-sm">Post directly from your device</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="px-6 pb-6">
              {/* Preparing state */}
              {step === 'preparing' && (
                <div className="text-center py-12">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-3 border-purple-400 border-t-transparent rounded-full mx-auto mb-4"
                    style={{ borderWidth: '3px' }}
                  />
                  <p className="text-white font-medium">Preparing your post...</p>
                  <p className="text-gray-500 text-sm mt-1">Getting image ready</p>
                </div>
              )}

              {/* Error state */}
              {step === 'error' && (
                <div className="text-center py-10">
                  <div className="w-14 h-14 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <X className="w-7 h-7 text-red-400" />
                  </div>
                  <p className="text-white font-medium mb-2">Something went wrong</p>
                  <p className="text-gray-400 text-sm mb-4">{error}</p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => { setStep('ready'); setError(''); }}
                      className="px-6 py-2 bg-white/10 text-white rounded-xl hover:bg-white/15 transition-all flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Try Again
                    </button>
                  </div>
                </div>
              )}

              {/* Done state */}
              {step === 'done' && (
                <div className="text-center py-10">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', damping: 12 }}
                  >
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                  </motion.div>
                  <p className="text-white font-bold text-lg mb-1">Shared Successfully! 🎉</p>
                  <p className="text-gray-400 text-sm mb-4">Your caption has been copied. Paste it in Instagram.</p>
                  <button
                    onClick={onClose}
                    className="px-8 py-2.5 bg-white/10 text-white rounded-xl hover:bg-white/15 transition-all"
                  >
                    Close
                  </button>
                </div>
              )}

              {/* Sharing state */}
              {step === 'sharing' && (
                <div className="text-center py-12">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-3 border-pink-400 border-t-transparent rounded-full mx-auto mb-4"
                    style={{ borderWidth: '3px' }}
                  />
                  <p className="text-white font-medium">Opening share menu...</p>
                  <p className="text-gray-500 text-sm mt-1">Select Instagram from the list</p>
                </div>
              )}

              {/* Ready state — main UI */}
              {step === 'ready' && (
                <div className="space-y-4">
                  {/* Post Preview */}
                  <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/30">
                    {/* Image */}
                    <div className="aspect-video relative bg-gradient-to-br from-purple-900/30 to-blue-900/30 overflow-hidden">
                      {imagePreviewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imagePreviewUrl}
                          alt="Post preview"
                          className="w-full h-full object-cover"
                        />
                      ) : post.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={post.imageUrl}
                          alt="Post preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <ImageIcon className="w-10 h-10 text-gray-600" />
                        </div>
                      )}
                      <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full flex items-center gap-1">
                        <ImageIcon className="w-3 h-3 text-purple-400" />
                        <span className="text-white text-[10px] font-medium">AI Generated</span>
                      </div>
                    </div>

                    {/* Caption preview */}
                    <div className="p-3">
                      <p className="text-white text-xs leading-relaxed line-clamp-2">{post.caption}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {post.hashtags.slice(0, 4).map((tag, i) => (
                          <span key={i} className="text-blue-400 text-[10px]">{tag}</span>
                        ))}
                        {post.hashtags.length > 4 && (
                          <span className="text-gray-500 text-[10px]">+{post.hashtags.length - 4} more</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Primary Action: Share to Instagram */}
                  <button
                    onClick={shareToInstagram}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-pink-500/20 hover:shadow-pink-500/40 active:scale-[0.98] transition-all duration-300 relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                    <Share2 className="w-5 h-5" />
                    <span>Share to Instagram</span>
                    <ArrowRight className="w-4 h-4 opacity-60" />
                  </button>

                  {/* Secondary Actions */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Copy Caption */}
                    <button
                      onClick={copyCaption}
                      className={`py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${
                        copied
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-white/10 text-white border border-white/10 hover:bg-white/15'
                      }`}
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy Caption
                        </>
                      )}
                    </button>

                    {/* Download Image */}
                    <button
                      onClick={downloadImage}
                      className="py-3 rounded-xl bg-white/10 text-white border border-white/10 hover:bg-white/15 font-medium text-sm flex items-center justify-center gap-2 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Save Image
                    </button>
                  </div>

                  {/* Open Instagram manually */}
                  <button
                    onClick={openInstagram}
                    className="w-full py-3 rounded-xl bg-white/5 text-gray-300 border border-white/5 hover:bg-white/10 font-medium text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Instagram App
                  </button>

                  {/* How it works */}
                  <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                      How it works
                    </h4>
                    <div className="space-y-2">
                      {[
                        { num: '1', text: 'Tap "Share to Instagram" above', color: 'text-pink-400' },
                        { num: '2', text: 'Select Instagram from share menu', color: 'text-purple-400' },
                        { num: '3', text: 'Caption is auto-copied — just paste!', color: 'text-blue-400' },
                      ].map((item) => (
                        <div key={item.num} className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center text-xs font-bold ${item.color}`}>
                            {item.num}
                          </div>
                          <span className="text-gray-300 text-sm">{item.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>

    {/* Hidden canvas for image processing */}
    <canvas ref={canvasRef} className="hidden" />
    </>
  );
}
