'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, TrendingUp, Users, Eye, MousePointer, UserCheck, RefreshCw, Download, Lightbulb, Calendar, ArrowUp, ArrowDown } from 'lucide-react';
import { PerformanceMetrics } from '@/types';
import { generateMockMetrics, generateMockInsights, formatNumber } from '@/utils/helpers';
import { exportAnalyticsToPDF } from '@/utils/pdf-export';

interface PerformanceAnalyticsProps {
  businessProfile: any;
}

export default function PerformanceAnalytics({ businessProfile }: PerformanceAnalyticsProps) {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    loadMetrics();
  }, [timeRange]);

  const loadMetrics = async () => {
    setIsLoading(true);
    
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockMetrics: PerformanceMetrics = {
      ...generateMockMetrics(),
      bestPerformingPost: 'Product showcase carousel - 2.4x engagement',
      insights: generateMockInsights()
    };
    
    setMetrics(mockMetrics);
    setIsLoading(false);
  };

  // Mock data for charts
  const engagementData = [
    { date: 'Mon', reach: 12000, engagement: 800, ctr: 2.1 },
    { date: 'Tue', reach: 15000, engagement: 1200, ctr: 2.8 },
    { date: 'Wed', reach: 18000, engagement: 1500, ctr: 3.2 },
    { date: 'Thu', reach: 22000, engagement: 1800, ctr: 3.6 },
    { date: 'Fri', reach: 28000, engagement: 2400, ctr: 4.1 },
    { date: 'Sat', reach: 32000, engagement: 2800, ctr: 4.4 },
    { date: 'Sun', reach: 35000, engagement: 3200, ctr: 4.6 }
  ];

  const contentTypeData = [
    { type: 'Reels', value: 35, color: '#ec4899' },
    { type: 'Carousel', value: 28, color: '#3b82f6' },
    { type: 'Stories', value: 22, color: '#8b5cf6' },
    { type: 'Posts', value: 15, color: '#10b981' }
  ];

  const growthData = [
    { month: 'Jan', followers: 1000, growth: 0 },
    { month: 'Feb', followers: 1200, growth: 20 },
    { month: 'Mar', followers: 1500, growth: 25 },
    { month: 'Apr', followers: 1800, growth: 20 },
    { month: 'May', followers: 2200, growth: 22 },
    { month: 'Jun', followers: 2800, growth: 27 }
  ];

  const exportAnalytics = async () => {
    if (!metrics) return;

    try {
      const exported = await exportAnalyticsToPDF(businessProfile.name);
      if (!exported) {
        throw new Error('PDF export failed');
      }
    } catch (error) {
      console.error('Failed to export PDF:', error);
      // Fallback to text export
      const analyticsText = `
PERFORMANCE ANALYTICS REPORT FOR ${businessProfile.name.toUpperCase()}

PERIOD: ${timeRange.toUpperCase()}

KEY METRICS:
- Reach: ${formatNumber(metrics.reach)}
- Engagement: ${formatNumber(metrics.engagement)}
- Click-Through Rate: ${metrics.ctr}%
- Profile Visits: ${formatNumber(metrics.profileVisits)}
- Followers: ${formatNumber(metrics.followers)}

BEST PERFORMING CONTENT:
${metrics.bestPerformingPost}

AI INSIGHTS:
${metrics.insights.map((insight, index) => `${index + 1}. ${insight}`).join('\n')}

RECOMMENDATIONS:
- Focus on carousel posts which perform 2.4x better
- Post during evening hours for maximum engagement
- Use video content to increase watch time by 80%
- Include questions in posts to boost comments by 50%
      `.trim();

      const blob = new Blob([analyticsText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${businessProfile.name.replace(/\s+/g, '_')}_Analytics_Report.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden flex items-center justify-center">
        <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
        <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
        
        <div className="relative z-10 text-center">
          <BarChart3 className="w-16 h-16 text-blue-400 mx-auto mb-6 animate-pulse" />
          <h2 className="text-3xl font-bold text-white mb-4">Loading Analytics</h2>
          <p className="text-gray-300 mb-8">Analyzing your performance metrics...</p>
          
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
            <h1 className="text-4xl font-bold gradient-text">Performance Analytics</h1>
          </div>
          <p className="text-gray-300 text-lg mb-6">
            Track metrics, get AI insights, and optimize your marketing strategy
          </p>
          
          {/* Time Range Selector */}
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-1 flex space-x-1">
              {(['7d', '30d', '90d'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    timeRange === range
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
                </button>
              ))}
            </div>
            
            <div className="flex space-x-4">
              <button
                onClick={loadMetrics}
                className="premium-button flex items-center space-x-2"
              >
                <RefreshCw className="w-5 h-5" />
                <span>Refresh</span>
              </button>
              <button
                onClick={exportAnalytics}
                className="premium-button flex items-center space-x-2"
              >
                <Download className="w-5 h-5" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>

        {metrics && (
          <div id="analytics-content">
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
              {[
                { label: 'Reach', value: formatNumber(metrics.reach), icon: Eye, color: 'text-blue-400', change: '+12%' },
                { label: 'Engagement', value: formatNumber(metrics.engagement), icon: Users, color: 'text-green-400', change: '+8%' },
                { label: 'CTR', value: `${metrics.ctr}%`, icon: MousePointer, color: 'text-purple-400', change: '+2.1%' },
                { label: 'Profile Visits', value: formatNumber(metrics.profileVisits), icon: UserCheck, color: 'text-orange-400', change: '+15%' },
                { label: 'Followers', value: formatNumber(metrics.followers), icon: TrendingUp, color: 'text-pink-400', change: '+5%' }
              ].map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="premium-card text-center"
                >
                  <div className="flex items-center justify-center mb-4">
                    <metric.icon className={`w-8 h-8 ${metric.color}`} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-1 count-up">
                    {metric.value}
                  </h3>
                  <p className="text-gray-400 text-sm mb-2">{metric.label}</p>
                  <div className="flex items-center justify-center space-x-1">
                    <ArrowUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs font-medium">{metric.change}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {/* Engagement Trend */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="premium-card"
              >
                <h3 className="text-xl font-bold text-white mb-6">Weekly Engagement Trend</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={engagementData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px'
                        }}
                      />
                      <Area type="monotone" dataKey="reach" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="engagement" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Content Performance */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="premium-card"
              >
                <h3 className="text-xl font-bold text-white mb-6">Content Performance by Type</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={contentTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {contentTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Growth Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="premium-card mb-12"
            >
              <h3 className="text-xl font-bold text-white mb-6">Follower Growth Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                    />
                    <Line type="monotone" dataKey="followers" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} />
                    <Line type="monotone" dataKey="growth" stroke="#ec4899" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: '#ec4899', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* AI Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* Best Performing Content */}
              <div className="premium-card">
                <div className="flex items-center space-x-3 mb-6">
                  <TrendingUp className="w-6 h-6 text-green-400" />
                  <h3 className="text-xl font-bold text-white">Best Performing Content</h3>
                </div>
                <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-green-500/30 rounded-xl p-6">
                  <p className="text-green-300 font-medium mb-2">
                    {metrics.bestPerformingPost}
                  </p>
                  <p className="text-gray-300 text-sm">
                    This content type consistently outperforms others by 2.4x engagement rate
                  </p>
                </div>
              </div>

              {/* AI Insights */}
              <div className="premium-card">
                <div className="flex items-center space-x-3 mb-6">
                  <Lightbulb className="w-6 h-6 text-yellow-400" />
                  <h3 className="text-xl font-bold text-white">AI Insights</h3>
                </div>
                <div className="space-y-3">
                  {metrics.insights.map((insight, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2"></div>
                      <p className="text-gray-300 text-sm leading-relaxed">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Recommendations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mt-12"
            >
              <div className="premium-card max-w-4xl mx-auto">
                <h3 className="text-2xl font-bold text-white mb-6">Optimization Recommendations</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-blue-400">Content Strategy</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start space-x-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>Create more carousel posts to maximize engagement</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>Post between 6-9 PM for optimal reach</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>Include video content in 40% of posts</span>
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-purple-400">Growth Tactics</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>Use interactive elements to boost engagement</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>Leverage user-generated content for authenticity</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-purple-400 mt-1">•</span>
                        <span>Collaborate with influencers for wider reach</span>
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
