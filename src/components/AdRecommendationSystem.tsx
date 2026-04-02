'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target, Users, DollarSign, RefreshCw, Download, Lightbulb, BarChart3 } from 'lucide-react';
import { AdRecommendation } from '@/types';
import { exportAdRecommendationsToPDF } from '@/utils/pdf-export';

interface AdRecommendationSystemProps {
  businessProfile: any;
}

export default function AdRecommendationSystem({ businessProfile }: AdRecommendationSystemProps) {
  const [recommendation, setRecommendation] = useState<AdRecommendation | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    generateRecommendation();
  }, [businessProfile]);

  const generateRecommendation = async () => {
    setIsGenerating(true);
    
    // Simulate AI generation delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock AI recommendation based on business profile
    const mockRecommendation: AdRecommendation = {
      objective: businessProfile.goals.includes('Increase Brand Awareness') 
        ? 'Brand Awareness & Reach' 
        : businessProfile.goals.includes('Boost Sales')
        ? 'Sales & Conversions'
        : 'Lead Generation',
      targetAudience: `${businessProfile.targetAudience} aged 25-45, interested in ${businessProfile.category.toLowerCase()}, active on social media`,
      budgetAllocation: {
        awareness: 35,
        consideration: 40,
        conversion: 25
      },
      bestFormats: [
        'Instagram Stories & Reels',
        'Facebook Carousel Ads',
        'Google Search Ads',
        'YouTube In-Stream Ads'
      ],
      estimatedROI: '3.5x - 5.2x'
    };
    
    setRecommendation(mockRecommendation);
    setIsGenerating(false);
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981'];

  const budgetData = recommendation ? [
    { name: 'Awareness', value: recommendation.budgetAllocation.awareness, color: '#3b82f6' },
    { name: 'Consideration', value: recommendation.budgetAllocation.consideration, color: '#8b5cf6' },
    { name: 'Conversion', value: recommendation.budgetAllocation.conversion, color: '#ec4899' }
  ] : [];

  const performanceData = [
    { metric: 'Reach', value: 85, target: 100 },
    { metric: 'Engagement', value: 72, target: 100 },
    { metric: 'Conversions', value: 68, target: 100 },
    { metric: 'ROI', value: 92, target: 100 }
  ];

  const exportRecommendation = async () => {
    if (!recommendation) return;

    try {
      const exported = await exportAdRecommendationsToPDF(businessProfile.name);
      if (!exported) {
        throw new Error('PDF export failed');
      }
    } catch (error) {
      console.error('Failed to export PDF:', error);
      // Fallback to text export
      const recommendationText = `
AI AD RECOMMENDATIONS FOR ${businessProfile.name.toUpperCase()}

CAMPAIGN OBJECTIVE:
${recommendation.objective}

TARGET AUDIENCE:
${recommendation.targetAudience}

BUDGET ALLOCATION:
- Awareness: ${recommendation.budgetAllocation.awareness}%
- Consideration: ${recommendation.budgetAllocation.consideration}%
- Conversion: ${recommendation.budgetAllocation.conversion}%

RECOMMENDED AD FORMATS:
${recommendation.bestFormats.map((format, index) => `${index + 1}. ${format}`).join('\n')}

ESTIMATED ROI:
${recommendation.estimatedROI}

Business Goals:
${businessProfile.goals.map((goal: string, index: number) => `${index + 1}. ${goal}`).join('\n')}

Brand Tone: ${businessProfile.tone}
Generated on: ${new Date().toLocaleDateString()}
      `.trim();

      const blob = new Blob([recommendationText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${businessProfile.name.replace(/\s+/g, '_')}_Ad_Recommendation.txt`;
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
          <BarChart3 className="w-16 h-16 text-blue-400 mx-auto mb-6 animate-pulse" />
          <h2 className="text-3xl font-bold text-white mb-4">Analyzing Your Ad Strategy</h2>
          <p className="text-gray-300 mb-8">AI is creating personalized ad recommendations...</p>
          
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
            <BarChart3 className="w-8 h-8 text-blue-400 mr-2" />
            <h1 className="text-4xl font-bold gradient-text">Ad Recommendation System</h1>
          </div>
          <p className="text-gray-300 text-lg mb-6">
            AI-powered ad strategy suggestions with budget allocation insights
          </p>
          
          <div className="flex justify-center space-x-4">
            <button
              onClick={generateRecommendation}
              className="premium-button flex items-center space-x-2"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Regenerate</span>
            </button>
            <button
              onClick={exportRecommendation}
              className="premium-button flex items-center space-x-2"
            >
              <Download className="w-5 h-5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {recommendation && (
          <div id="ad-recommendations-content">
            {/* Main Recommendation Card */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {/* Campaign Objective */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="premium-card"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <Target className="w-8 h-8 text-blue-400" />
                  <h2 className="text-2xl font-bold text-white">Campaign Objective</h2>
                </div>
                
                <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-xl p-6 mb-6">
                  <h3 className="text-xl font-semibold text-blue-300 mb-2">
                    {recommendation.objective}
                  </h3>
                  <p className="text-gray-300">
                    Optimized for your business goals and target audience
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-3">Target Audience</h4>
                    <p className="text-gray-300 leading-relaxed">
                      {recommendation.targetAudience}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-3">Estimated ROI</h4>
                    <div className="flex items-center space-x-3">
                      <DollarSign className="w-6 h-6 text-green-400" />
                      <span className="text-2xl font-bold text-green-400">
                        {recommendation.estimatedROI}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Budget Allocation */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="premium-card"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <DollarSign className="w-8 h-8 text-green-400" />
                  <h2 className="text-2xl font-bold text-white">Budget Allocation</h2>
                </div>
                
                <div className="h-64 mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={budgetData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {budgetData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {budgetData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="text-gray-300">{item.name}</span>
                      </div>
                      <span className="text-white font-semibold">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Best Formats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="premium-card mb-12"
            >
              <div className="flex items-center space-x-3 mb-6">
                <Lightbulb className="w-8 h-8 text-yellow-400" />
                <h2 className="text-2xl font-bold text-white">Recommended Ad Formats</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {recommendation.bestFormats.map((format, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                    className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-xl p-4 text-center"
                  >
                    <div className="text-2xl mb-2">
                      {format.includes('Instagram') && '📷'}
                      {format.includes('Facebook') && '📘'}
                      {format.includes('Google') && '🔍'}
                      {format.includes('YouTube') && '📺'}
                    </div>
                    <h3 className="text-white font-semibold mb-1">{format}</h3>
                    <p className="text-gray-300 text-sm">
                      {format.includes('Stories') && 'High engagement, ephemeral content'}
                      {format.includes('Carousel') && 'Multi-product showcase'}
                      {format.includes('Search') && 'Intent-based targeting'}
                      {format.includes('In-Stream') && 'Video advertising'}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Performance Projections */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="premium-card"
            >
              <div className="flex items-center space-x-3 mb-6">
                <TrendingUp className="w-8 h-8 text-green-400" />
                <h2 className="text-2xl font-bold text-white">Performance Projections</h2>
              </div>
              
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="metric" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="target" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* AI Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="mt-12"
            >
              <div className="premium-card max-w-4xl mx-auto">
                <h3 className="text-2xl font-bold text-white mb-6">AI Insights & Recommendations</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-blue-400">Strategic Advice</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start space-x-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>Focus on consideration phase (40% budget) for optimal conversion rates</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>Instagram and Facebook formats best suit your target demographic</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>Expected ROI of 3.5x-5.2x based on industry benchmarks</span>
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-purple-400">Optimization Tips</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>A/B test creative assets to improve engagement rates</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>Monitor campaign performance weekly and adjust budget allocation</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>Use retargeting campaigns to improve conversion rates</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
