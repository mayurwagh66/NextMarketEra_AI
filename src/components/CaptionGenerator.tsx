'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Copy, CheckCircle, RefreshCw, Download, FileText, Hash, ArrowRight } from 'lucide-react';
import { CaptionVariation } from '@/types';
import { generateCaptions } from '@/lib/ai';
import { exportCaptionsToPDF } from '@/utils/pdf-export';

interface CaptionGeneratorProps {
  businessProfile: any;
}

export default function CaptionGenerator({ businessProfile }: CaptionGeneratorProps) {
  const [productDetails, setProductDetails] = useState('');
  const [captions, setCaptions] = useState<CaptionVariation[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generateCaptionsForProduct = async () => {
    if (!productDetails.trim()) return;
    
    setIsGenerating(true);
    try {
      const generatedCaptions = await generateCaptions(productDetails, businessProfile.tone);
      const formattedCaptions = generatedCaptions.map((caption: any, index: number) => ({
        id: Math.random().toString(36).substr(2, 9),
        text: caption.text,
        hashtags: Array.isArray(caption.hashtags) ? caption.hashtags : [],
        cta: caption.cta,
        tone: businessProfile.tone
      }));
      setCaptions(formattedCaptions);
    } catch (error) {
      console.error('Error generating captions:', error);
      // Fallback captions
      const fallbackCaptions = [
        {
          id: Math.random().toString(36).substr(2, 9),
          text: `Check out our amazing ${productDetails}! Quality you can trust from ${businessProfile.name}.`,
          hashtags: ['#quality', '#business', '#product', businessProfile.name.toLowerCase().replace(/\s+/g, '')],
          cta: 'Shop now and experience the difference!',
          tone: businessProfile.tone
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          text: `Discover why customers love our ${productDetails} at ${businessProfile.name}. Premium quality meets affordability.`,
          hashtags: ['#premium', '#customers', '#value', businessProfile.name.toLowerCase().replace(/\s+/g, '')],
          cta: 'Visit us today and see for yourself!',
          tone: businessProfile.tone
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          text: `Transform your experience with our ${productDetails} from ${businessProfile.name}. Innovation at its best.`,
          hashtags: ['#innovation', '#transform', '#excellence', businessProfile.name.toLowerCase().replace(/\s+/g, '')],
          cta: 'Get yours now - limited stock available!',
          tone: businessProfile.tone
        }
      ];
      setCaptions(fallbackCaptions);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (caption: CaptionVariation, index: number) => {
    const fullText = `${caption.text}\n\n${caption.hashtags.map(tag => `#${tag}`).join(' ')}\n\n${caption.cta}`;
    
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const exportCaptions = async () => {
    try {
      const exported = await exportCaptionsToPDF(businessProfile.name);
      if (!exported) {
        throw new Error('PDF export failed');
      }
    } catch (error) {
      console.error('Failed to export PDF:', error);
      // Fallback to text export
      const captionsText = `
AI-Generated Captions for ${businessProfile.name}
Product/Service: ${productDetails}
Brand Tone: ${businessProfile.tone}

${captions.map((caption, index) => `
Caption ${index + 1}:
${caption.text}

Call to Action:
${caption.cta}

Hashtags:
${caption.hashtags.map(tag => `#${tag}`).join(' ')}

---
`).join('\n')}
      `.trim();

      const blob = new Blob([captionsText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${businessProfile.name.replace(/\s+/g, '_')}_Captions.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden">
      {/* Floating gradient orbs */}
      <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
      <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
      
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-blue-400 mr-2" />
            <h1 className="text-4xl font-bold gradient-text">AI Caption Generator</h1>
          </div>
          <p className="text-gray-300 text-lg mb-6">
            Generate ready-to-use captions with hashtags and CTAs in seconds
          </p>
        </div>

        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card max-w-4xl mx-auto mb-12"
        >
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Product or Service Details
            </label>
            <textarea
              value={productDetails}
              onChange={(e) => setProductDetails(e.target.value)}
              className="premium-textarea w-full"
              rows={4}
              placeholder="Describe your product or service in detail. Include features, benefits, target audience, and what makes it special..."
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-400">
              <p>Brand Tone: <span className="text-white font-medium">{businessProfile.tone}</span></p>
              <p>Business: <span className="text-white font-medium">{businessProfile.name}</span></p>
            </div>
            
            <div className="flex space-x-4">
              <button
                onClick={generateCaptionsForProduct}
                disabled={!productDetails.trim() || isGenerating}
                className={`premium-button flex items-center space-x-2 ${
                  !productDetails.trim() || isGenerating ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <Sparkles className="w-5 h-5" />
                <span>{isGenerating ? 'Generating...' : 'Generate Captions'}</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-12"
            >
              <div className="flex items-center justify-center mb-6">
                <Sparkles className="w-12 h-12 text-blue-400 animate-pulse" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Creating Your Captions</h3>
              <p className="text-gray-300">AI is crafting engaging captions for your business...</p>
              
              <div className="flex items-center justify-center space-x-2 mt-6">
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generated Captions */}
        {captions.length > 0 && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Export Button */}
            <div className="flex justify-center mb-8">
              <button
                onClick={exportCaptions}
                className="premium-button flex items-center space-x-2"
              >
                <Download className="w-5 h-5" />
                <span>Export All Captions</span>
              </button>
            </div>

            {/* Captions Grid */}
            <div id="captions-content" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {captions.map((caption, index) => (
                <motion.div
                  key={caption.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="premium-card"
                >
                  {/* Caption Header */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Option {index + 1}</h3>
                    <button
                      onClick={() => copyToClipboard(caption, index)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      {copiedIndex === index ? (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Caption Text */}
                  <div className="mb-4">
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {caption.text}
                    </p>
                  </div>

                  {/* CTA */}
                  <div className="mb-4">
                    <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-lg p-3">
                      <p className="text-blue-300 font-medium text-sm">
                        {caption.cta}
                      </p>
                    </div>
                  </div>

                  {/* Hashtags */}
                  <div className="mb-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Hash className="w-4 h-4 text-purple-400" />
                      <span className="text-sm text-gray-400">Hashtags</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {caption.hashtags.map((hashtag, hashtagIndex) => (
                        <span
                          key={hashtagIndex}
                          className="text-xs text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded"
                        >
                          #{hashtag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Copy Button */}
                  <button
                    onClick={() => copyToClipboard(caption, index)}
                    className="w-full premium-button flex items-center justify-center space-x-2"
                  >
                    {copiedIndex === index ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        <span>Copy Caption</span>
                      </>
                    )}
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Tips Section */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-16"
            >
              <div className="premium-card max-w-4xl mx-auto">
                <h3 className="text-2xl font-bold text-white mb-6">Caption Writing Tips</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-blue-400">Best Practices</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start space-x-2">
                        <span className="text-green-400 mt-1">•</span>
                        <span>Keep captions concise but informative</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-400 mt-1">•</span>
                        <span>Use a strong call-to-action to drive engagement</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-400 mt-1">•</span>
                        <span>Include 5-10 relevant hashtags for better reach</span>
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-purple-400">AI Optimization</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>Captions are tailored to your brand voice</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>Hashtags are optimized for trending topics</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>CTAs are designed to maximize conversions</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Empty State */}
        {!isGenerating && captions.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="max-w-md mx-auto">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Ready to Generate Captions</h3>
              <p className="text-gray-300 mb-6">
                Enter your product or service details above and let AI create engaging captions for your business
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                <ArrowRight className="w-4 h-4" />
                <span>Describe your product to get started</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
