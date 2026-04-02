'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, TrendingUp, Lightbulb, RefreshCw, Download,
  AlertCircle, Sparkles, Target, Megaphone, Film, Palette,
  MousePointerClick, Tag, Camera, MessageCircle, Globe,
  Briefcase, Share2, Copy, Check, ChevronDown, ChevronUp,
  Zap, Eye, Users, ShoppingBag, Heart, Star
} from 'lucide-react';
import { Festival, FestivalCampaign } from '@/types';
import { INDIAN_FESTIVALS } from '@/lib/constants';
import { generateFestivalCampaigns } from '@/lib/ai';
import { exportFestivalCampaignsToPDF } from '@/utils/pdf-export';
import { getDaysUntil } from '@/utils/helpers';

interface FestivalEngineProps {
  businessProfile: any;
}

const getPlatformIcon = (platform: string) => {
  switch (platform?.toLowerCase()) {
    case 'instagram': return Camera;
    case 'whatsapp': return MessageCircle;
    case 'facebook': return Globe;
    case 'linkedin': return Briefcase;
    default: return Share2;
  }
};

const getPlatformColor = (platform: string) => {
  switch (platform?.toLowerCase()) {
    case 'instagram': return 'from-pink-500 to-purple-600';
    case 'whatsapp': return 'from-green-500 to-emerald-600';
    case 'facebook': return 'from-blue-500 to-blue-700';
    case 'linkedin': return 'from-sky-500 to-blue-600';
    case 'youtube': return 'from-red-500 to-red-700';
    default: return 'from-gray-500 to-gray-700';
  }
};

const getTagColor = (tag: string) => {
  const colors: Record<string, string> = {
    '#Sales': 'bg-green-500/20 text-green-400 border-green-500/30',
    '#Engagement': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    '#Awareness': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    '#Branding': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    '#LeadGen': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    '#Community': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    '#Loyalty': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    '#Seasonal': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    '#Viral': 'bg-red-500/20 text-red-400 border-red-500/30',
    '#UGC': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  };
  return colors[tag] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
};

const getTagIcon = (tag: string) => {
  switch (tag) {
    case '#Sales': return ShoppingBag;
    case '#Engagement': return Heart;
    case '#Awareness': return Eye;
    case '#Branding': return Star;
    case '#LeadGen': return Target;
    case '#Community': return Users;
    case '#Loyalty': return Heart;
    case '#Viral': return Zap;
    case '#UGC': return Users;
    default: return Tag;
  }
};

export default function FestivalEngine({ businessProfile }: FestivalEngineProps) {
  const [upcomingFestivals, setUpcomingFestivals] = useState<Festival[]>([]);
  const [selectedFestival, setSelectedFestival] = useState<Festival | null>(null);
  const [campaigns, setCampaigns] = useState<FestivalCampaign[]>([]);
  const [isGeneratingCampaigns, setIsGeneratingCampaigns] = useState(false);
  const [expandedCampaign, setExpandedCampaign] = useState<number | null>(null);
  const [copiedCTA, setCopiedCTA] = useState<number | null>(null);
  const campaignsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sortedFestivals = INDIAN_FESTIVALS
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .filter(festival => getDaysUntil(festival.date) >= 0)
      .slice(0, 8);

    setUpcomingFestivals(sortedFestivals);
  }, []);

  const generateCampaigns = async (festival: Festival) => {
    setSelectedFestival(festival);
    setIsGeneratingCampaigns(true);
    setCampaigns([]);
    setExpandedCampaign(null);

    // Scroll to campaign section immediately to show loading
    setTimeout(() => {
      campaignsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    try {
      const generatedCampaigns = await generateFestivalCampaigns(festival.name, businessProfile.category);
      setCampaigns(generatedCampaigns);
      setExpandedCampaign(0); // Auto-expand first campaign
      // Scroll again after campaigns load
      setTimeout(() => {
        campaignsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    } catch (error) {
      console.error('Error generating campaigns:', error);
      const fallbackCampaigns: FestivalCampaign[] = [
        {
          name: `${festival.name} Special Offer`,
          description: `Celebrate ${festival.name} with our exclusive special offers and discounts at ${businessProfile.name}. Drive festive excitement and seasonal sales.`,
          targetAudience: 'Existing customers and new prospects',
          platform: 'Instagram',
          contentType: 'Reel',
          creativeAngle: 'Behind-the-scenes of festive preparations — authentic, relatable, and engaging.',
          cta: `🎉 Shop ${festival.name} Deals Now!`,
          tags: ['#Sales', '#Seasonal'],
          outcome: 'Increase sales by 25%',
          budget: 'medium'
        },
        {
          name: `${festival.name} Content Series`,
          description: `Create a series of engaging posts around ${festival.name} themes relevant to ${businessProfile.category}. Build anticipation with daily content.`,
          targetAudience: 'Social media followers and local community',
          platform: 'Instagram',
          contentType: 'Carousel',
          creativeAngle: 'Storytelling carousel blending festival traditions with your brand story.',
          cta: '💬 Share your favorite festival moment!',
          tags: ['#Engagement', '#Branding'],
          outcome: 'Boost engagement by 40%',
          budget: 'low'
        }
      ];
      setCampaigns(fallbackCampaigns);
      setExpandedCampaign(0);
      setTimeout(() => {
        campaignsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    } finally {
      setIsGeneratingCampaigns(false);
    }
  };

  const getDaysUntilText = (date: Date) => {
    const days = getDaysUntil(date);
    if (days === 0) return 'Today!';
    if (days === 1) return 'Tomorrow';
    if (days < 0) return 'Passed';
    return `${days} days`;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'religious': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'cultural': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'national': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'seasonal': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getBudgetColor = (budget: string) => {
    switch (budget) {
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getUrgencyGlow = (date: Date) => {
    const days = getDaysUntil(date);
    if (days <= 3) return 'ring-2 ring-red-500/60 shadow-[0_0_20px_rgba(239,68,68,0.3)]';
    if (days <= 7) return 'ring-2 ring-orange-500/40 shadow-[0_0_15px_rgba(249,115,22,0.2)]';
    if (days <= 14) return 'ring-1 ring-yellow-500/30';
    return '';
  };

  const copyCTA = (cta: string, index: number) => {
    navigator.clipboard.writeText(cta);
    setCopiedCTA(index);
    setTimeout(() => setCopiedCTA(null), 2000);
  };

  const exportCampaigns = async () => {
    if (!selectedFestival || campaigns.length === 0) return;

    try {
      const exported = await exportFestivalCampaignsToPDF(businessProfile.name);
      if (!exported) throw new Error('PDF export failed');
    } catch (error) {
      console.error('Failed to export PDF:', error);
      const campaignsText = `
Festival Marketing Campaigns for ${businessProfile.name}
Festival: ${selectedFestival.name}
Date: ${selectedFestival.date.toLocaleDateString()}
Category: ${selectedFestival.category}

${campaigns.map((campaign, index) => `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 Campaign ${index + 1}: ${campaign.name}
📝 Description: ${campaign.description}
🎯 Target Audience: ${campaign.targetAudience}
📱 Platform: ${campaign.platform}
🎬 Content Type: ${campaign.contentType}
🎨 Creative Angle: ${campaign.creativeAngle}
🔥 CTA: ${campaign.cta}
🏷  Tags: ${campaign.tags.join(', ')}
📊 Expected Outcome: ${campaign.outcome}
💰 Budget: ${campaign.budget.toUpperCase()}
`).join('\n')}
      `.trim();

      const blob = new Blob([campaignsText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${businessProfile.name.replace(/\s+/g, '_')}_${selectedFestival.name}_Campaigns.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden">
      {/* Floating gradient orbs */}
      <div className="floating-orb w-96 h-96 bg-orange-500/20 top-0 left-0"></div>
      <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-orange-400 mr-2" />
            <h1 className="text-4xl font-bold gradient-text">Festival & Trend Engine</h1>
          </div>
          <p className="text-gray-300 text-lg mb-2">
            India-first festival awareness with AI-powered campaign ideas
          </p>
          <p className="text-gray-500 text-sm">
            Click on any festival to generate complete campaign blueprints with platform, content type, creative angles & CTAs
          </p>
        </div>

        {/* Upcoming Festivals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {upcomingFestivals.map((festival, index) => (
            <motion.div
              key={festival.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`premium-card cursor-pointer transition-all duration-300 ${getUrgencyGlow(festival.date)} ${
                selectedFestival?.id === festival.id ? 'ring-2 ring-orange-500 shadow-glow-orange' : ''
              }`}
              onClick={() => generateCampaigns(festival)}
            >
              {/* Festival Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">{festival.name}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(festival.category)}`}>
                  {festival.category}
                </span>
              </div>

              {/* Countdown */}
              <div className="mb-4">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-orange-400" />
                  <span className={`font-bold text-lg ${
                    getDaysUntil(festival.date) <= 7 ? 'text-orange-400 animate-pulse' : 'text-white'
                  }`}>
                    {getDaysUntilText(festival.date)}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-1">
                  {festival.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>

              {/* Festival Description */}
              <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                {festival.description}
              </p>

              {/* Generate Button */}
              <button className="w-full premium-button flex items-center justify-center space-x-2 text-sm">
                <Lightbulb className="w-4 h-4" />
                <span>Generate Campaigns</span>
              </button>
            </motion.div>
          ))}
        </div>

        {/* Campaign Generation */}
        <div ref={campaignsRef}></div>
        <AnimatePresence>
          {selectedFestival && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              {/* Campaign Header */}
              <div className="premium-card max-w-5xl mx-auto mb-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                      {selectedFestival.name} Campaign Ideas
                    </h2>
                    <p className="text-gray-300">
                      AI-generated campaign blueprints for <span className="text-blue-400 font-medium">{businessProfile.name}</span>
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => generateCampaigns(selectedFestival)}
                      className="premium-button flex items-center space-x-2"
                      disabled={isGeneratingCampaigns}
                    >
                      <RefreshCw className={`w-5 h-5 ${isGeneratingCampaigns ? 'animate-spin' : ''}`} />
                      <span>Regenerate</span>
                    </button>
                    <button
                      onClick={exportCampaigns}
                      className="premium-button flex items-center space-x-2"
                      disabled={campaigns.length === 0}
                    >
                      <Download className="w-5 h-5" />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                {/* Loading State */}
                {isGeneratingCampaigns && (
                  <div className="text-center py-12">
                    <div className="flex items-center justify-center mb-4">
                      <div className="relative">
                        <Sparkles className="w-16 h-16 text-orange-400 animate-pulse" />
                        <div className="absolute inset-0 w-16 h-16 bg-orange-400/20 rounded-full animate-ping"></div>
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">Creating Campaign Blueprints</h3>
                    <p className="text-gray-300 mb-1">AI is crafting festival-specific campaigns with platforms, content types & CTAs...</p>
                    <p className="text-gray-500 text-sm">This may take a few seconds</p>

                    <div className="flex items-center justify-center space-x-2 mt-6">
                      <div className="w-3 h-3 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                      <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                )}

                {/* Campaigns List */}
                {!isGeneratingCampaigns && campaigns.length > 0 && (
                  <div id="festival-campaigns-content" className="space-y-6">
                    {campaigns.map((campaign, index) => {
                      const PlatformIcon = getPlatformIcon(campaign.platform);
                      const isExpanded = expandedCampaign === index;

                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: index * 0.15 }}
                          className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-300"
                        >
                          {/* Campaign Card Header — Always Visible */}
                          <div
                            className="p-6 cursor-pointer"
                            onClick={() => setExpandedCampaign(isExpanded ? null : index)}
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center space-x-3">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getPlatformColor(campaign.platform)} flex items-center justify-center shadow-lg`}>
                                  <PlatformIcon className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <h3 className="text-xl font-semibold text-white">
                                    💡 {campaign.name}
                                  </h3>
                                  <div className="flex items-center space-x-3 mt-1">
                                    <span className="text-sm text-gray-400 flex items-center space-x-1">
                                      <Megaphone className="w-3.5 h-3.5" />
                                      <span>{campaign.platform}</span>
                                    </span>
                                    <span className="text-gray-600">•</span>
                                    <span className="text-sm text-gray-400 flex items-center space-x-1">
                                      <Film className="w-3.5 h-3.5" />
                                      <span>{campaign.contentType}</span>
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${getBudgetColor(campaign.budget)}`}>
                                  {campaign.budget.toUpperCase()} BUDGET
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-5 h-5 text-gray-400" />
                                ) : (
                                  <ChevronDown className="w-5 h-5 text-gray-400" />
                                )}
                              </div>
                            </div>

                            {/* Description — Always visible */}
                            <p className="text-gray-300 text-sm leading-relaxed">
                              📝 {campaign.description}
                            </p>

                            {/* Tags — Always visible */}
                            <div className="flex flex-wrap gap-2 mt-4">
                              {campaign.tags.map((tag, tagIndex) => {
                                const TagIcon = getTagIcon(tag);
                                return (
                                  <span
                                    key={tagIndex}
                                    className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center space-x-1 ${getTagColor(tag)}`}
                                  >
                                    <TagIcon className="w-3 h-3" />
                                    <span>{tag}</span>
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          {/* Expanded Details */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                              >
                                <div className="px-6 pb-6 border-t border-white/10 pt-5">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {/* Target Audience */}
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                                      <div className="flex items-center space-x-2 mb-2">
                                        <Target className="w-4 h-4 text-blue-400" />
                                        <h4 className="text-sm font-semibold text-blue-400">🎯 Target Audience</h4>
                                      </div>
                                      <p className="text-gray-300 text-sm leading-relaxed">{campaign.targetAudience}</p>
                                    </div>

                                    {/* Platform & Content Type */}
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                                      <div className="flex items-center space-x-2 mb-2">
                                        <Film className="w-4 h-4 text-purple-400" />
                                        <h4 className="text-sm font-semibold text-purple-400">📱 Platform & Content</h4>
                                      </div>
                                      <div className="flex items-center space-x-3">
                                        <div className={`px-3 py-1.5 rounded-lg bg-gradient-to-r ${getPlatformColor(campaign.platform)} text-white text-sm font-medium flex items-center space-x-1.5`}>
                                          <PlatformIcon className="w-4 h-4" />
                                          <span>{campaign.platform}</span>
                                        </div>
                                        <div className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-sm font-medium flex items-center space-x-1.5">
                                          <Film className="w-4 h-4 text-purple-400" />
                                          <span>🎬 {campaign.contentType}</span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Creative Angle */}
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/5 md:col-span-2">
                                      <div className="flex items-center space-x-2 mb-2">
                                        <Palette className="w-4 h-4 text-pink-400" />
                                        <h4 className="text-sm font-semibold text-pink-400">🎨 Creative Angle</h4>
                                      </div>
                                      <p className="text-gray-300 text-sm leading-relaxed italic">
                                        &ldquo;{campaign.creativeAngle}&rdquo;
                                      </p>
                                    </div>

                                    {/* CTA */}
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/5 md:col-span-2">
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center space-x-2">
                                          <MousePointerClick className="w-4 h-4 text-orange-400" />
                                          <h4 className="text-sm font-semibold text-orange-400">🔥 Call to Action</h4>
                                        </div>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            copyCTA(campaign.cta, index);
                                          }}
                                          className="flex items-center space-x-1 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 rounded-lg hover:bg-white/10"
                                        >
                                          {copiedCTA === index ? (
                                            <>
                                              <Check className="w-3 h-3 text-green-400" />
                                              <span className="text-green-400">Copied!</span>
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="w-3 h-3" />
                                              <span>Copy CTA</span>
                                            </>
                                          )}
                                        </button>
                                      </div>
                                      <div className="bg-gradient-to-r from-orange-500/10 to-pink-500/10 border border-orange-500/20 rounded-lg p-3">
                                        <p className="text-white font-semibold text-base">{campaign.cta}</p>
                                      </div>
                                    </div>

                                    {/* Expected Outcome */}
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/5 md:col-span-2">
                                      <div className="flex items-center space-x-2 mb-2">
                                        <TrendingUp className="w-4 h-4 text-green-400" />
                                        <h4 className="text-sm font-semibold text-green-400">📊 Expected Outcome</h4>
                                      </div>
                                      <p className="text-gray-300 text-sm">{campaign.outcome}</p>
                                    </div>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex flex-wrap gap-3 mt-5">
                                    <button className="premium-button flex items-center space-x-2 text-sm">
                                      <TrendingUp className="w-4 h-4" />
                                      <span>Start Campaign</span>
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const text = `💡 ${campaign.name}\n📝 ${campaign.description}\n🎯 ${campaign.targetAudience}\n📱 ${campaign.platform}\n🎬 ${campaign.contentType}\n🎨 ${campaign.creativeAngle}\n🔥 ${campaign.cta}\n🏷 ${campaign.tags.join(' ')}`;
                                        navigator.clipboard.writeText(text);
                                      }}
                                      className="px-4 py-2 rounded-xl bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white transition-all duration-200 flex items-center space-x-2 text-sm border border-white/10"
                                    >
                                      <Copy className="w-4 h-4" />
                                      <span>Copy All Details</span>
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Festival Tips */}
              {!isGeneratingCampaigns && campaigns.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <div className="premium-card max-w-5xl mx-auto">
                    <h3 className="text-2xl font-bold text-white mb-6">
                      {selectedFestival.name} Marketing Tips
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <h4 className="text-lg font-semibold text-orange-400">Festival Insights</h4>
                        <ul className="space-y-2 text-gray-300 text-sm">
                          <li className="flex items-start space-x-2">
                            <span className="text-orange-400 mt-1">•</span>
                            <span>{selectedFestival.description}</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="text-orange-400 mt-1">•</span>
                            <span>Start campaigns 1-2 weeks before the festival for maximum impact</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="text-orange-400 mt-1">•</span>
                            <span>Use festival-specific hashtags and culturally relevant imagery</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="text-orange-400 mt-1">•</span>
                            <span>Schedule posts during peak engagement hours (6-9 PM IST)</span>
                          </li>
                        </ul>
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-lg font-semibold text-purple-400">AI Recommendations</h4>
                        <ul className="space-y-2 text-gray-300 text-sm">
                          <li className="flex items-start space-x-2">
                            <span className="text-purple-400 mt-1">•</span>
                            <span>Campaigns are optimized for {businessProfile.category}</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="text-purple-400 mt-1">•</span>
                            <span>Budget estimates based on industry benchmarks</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="text-purple-400 mt-1">•</span>
                            <span>Platforms chosen based on content type and audience behavior</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="text-purple-400 mt-1">•</span>
                            <span>CTAs are designed to drive immediate action and conversions</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!selectedFestival && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="max-w-md mx-auto">
              <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Choose a Festival</h3>
              <p className="text-gray-300 mb-6">
                Select any upcoming festival to generate AI-powered campaign ideas for your business
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                <AlertCircle className="w-4 h-4" />
                <span>Click on any festival card to get started</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
