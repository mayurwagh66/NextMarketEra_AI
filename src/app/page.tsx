'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home as HomeIcon,
  Calendar, 
  FileText, 
  CalendarDays, 
  TrendingUp, 
  BarChart3, 
  CheckSquare,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  Target,
  Users,
  Wand2,
  Film
} from 'lucide-react';
import OnboardingForm from '@/components/OnboardingForm';
import ProfileGenerator from '@/components/ProfileGenerator';
import ContentPlanner from '@/components/ContentPlanner';
import CaptionGenerator from '@/components/CaptionGenerator';
import AIPostCreator from '@/components/AIPostCreator';
import FestivalEngine from '@/components/FestivalEngine';
import AdRecommendationSystem from '@/components/AdRecommendationSystem';
import PerformanceAnalytics from '@/components/PerformanceAnalytics';
import DailyActionPanel from '@/components/DailyActionPanel';
import ReelGenerator from '@/components/ReelGenerator';
import IntroAnimation from '@/components/IntroAnimation';
import { BusinessProfile, OnboardingData } from '@/types';

type AppState = 'landing' | 'onboarding' | 'profile' | 'dashboard';

interface DashboardProps {
  businessProfile: BusinessProfile;
  onBack: () => void;
}

function Dashboard({ businessProfile, onBack }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigationItems = [
    { id: 'overview', label: 'Overview', icon: HomeIcon },
    { id: 'planner', label: 'Content Planner', icon: Calendar },
    { id: 'captions', label: 'Caption Generator', icon: FileText },
    { id: 'post-creator', label: 'AI Post Creator', icon: Wand2 },
    { id: 'reels', label: 'Reel Generator', icon: Film },
    { id: 'festivals', label: 'Festival Engine', icon: CalendarDays },
    { id: 'ads', label: 'Ad Recommendations', icon: TrendingUp },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'actions', label: 'Daily Actions', icon: CheckSquare },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'planner':
        return <ContentPlanner businessProfile={businessProfile} />;
      case 'captions':
        return <CaptionGenerator businessProfile={businessProfile} />;
      case 'post-creator':
        return <AIPostCreator businessProfile={businessProfile} />;
      case 'reels':
        return <ReelGenerator businessProfile={businessProfile} />;
      case 'festivals':
        return <FestivalEngine businessProfile={businessProfile} />;
      case 'ads':
        return <AdRecommendationSystem businessProfile={businessProfile} />;
      case 'analytics':
        return <PerformanceAnalytics businessProfile={businessProfile} />;
      case 'actions':
        return <DailyActionPanel businessProfile={businessProfile} />;
      default:
        return <Overview businessProfile={businessProfile} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden">
      {/* Floating gradient orbs */}
      <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
      <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
      
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="premium-button p-2"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div className="relative z-10 flex">
        {/* Sidebar */}
        <motion.div
          initial={{ x: -300 }}
          animate={{ x: isSidebarOpen || window.innerWidth >= 1024 ? 0 : -300 }}
          className="fixed lg:static inset-y-0 left-0 z-40 w-64 bg-black/40 backdrop-blur-lg border-r border-white/10"
        >
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-8">
              <Sparkles className="w-8 h-8 text-blue-400" />
              <h1 className="text-xl font-bold gradient-text">NextMarketEra AI</h1>
            </div>
            
            <div className="mb-6">
              <h2 className="text-sm font-medium text-gray-400 mb-2">Business</h2>
              <p className="text-white font-semibold">{businessProfile.name}</p>
              <p className="text-gray-400 text-sm">{businessProfile.category}</p>
            </div>

            <nav className="space-y-2">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="mt-8 pt-8 border-t border-white/10">
              <button
                onClick={onBack}
                className="w-full text-left px-4 py-3 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
              >
                Sign Out
              </button>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

function Overview({ businessProfile }: { businessProfile: BusinessProfile }) {
  const quickStats = [
    { label: 'Content Ideas', value: '7+', icon: Calendar, color: 'from-blue-500 to-cyan-400', glow: 'shadow-blue-500/20' },
    { label: 'Festivals Ready', value: '8', icon: CalendarDays, color: 'from-purple-500 to-pink-400', glow: 'shadow-purple-500/20' },
    { label: 'AI Insights', value: '12', icon: TrendingUp, color: 'from-emerald-500 to-teal-400', glow: 'shadow-emerald-500/20' },
    { label: 'Actions Today', value: '4', icon: CheckSquare, color: 'from-orange-500 to-amber-400', glow: 'shadow-orange-500/20' }
  ];

  const featureCards = [
    {
      title: 'Content Planning',
      description: 'AI-powered weekly calendar with platform-specific content, best posting times & hashtag strategies',
      image: '/content_planning.png',
      gradient: 'from-blue-600/80 to-indigo-700/80',
      badge: 'AI Powered',
      badgeColor: 'bg-blue-500',
    },
    {
      title: 'Business Growth',
      description: 'Smart analytics, audience targeting & ad recommendations to scale your business faster',
      image: '/business_growth.png',
      gradient: 'from-purple-600/80 to-fuchsia-700/80',
      badge: 'Trending',
      badgeColor: 'bg-purple-500',
    },
    {
      title: 'Festival Campaigns',
      description: 'India-first festival engine with ready-made campaigns for Diwali, Holi, Navratri & more',
      image: '/festival_campaigns.png',
      gradient: 'from-orange-600/80 to-rose-700/80',
      badge: '8 Upcoming',
      badgeColor: 'bg-orange-500',
    },
  ];

  const marketingTips = [
    { icon: Target, tip: 'Post consistently at peak hours for 3x more engagement', color: 'text-pink-400' },
    { icon: Users, tip: 'User-generated content boosts trust by 85%', color: 'text-cyan-400' },
    { icon: TrendingUp, tip: 'Video content gets 2x more reach on Instagram', color: 'text-green-400' },
    { icon: Sparkles, tip: 'Festival campaigns drive 40% more conversions', color: 'text-amber-400' },
  ];

  return (
    <div className="p-4 md:p-8 overflow-y-auto max-h-screen scrollbar-hide">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative rounded-2xl overflow-hidden h-64 md:h-72"
        >
          <img
            src="/marketing_hero.png"
            alt="Marketing Dashboard"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent" />
          <div className="relative z-10 h-full flex flex-col justify-end p-6 md:p-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-sm font-medium">AI Engine Active</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Welcome back, <span className="gradient-text">{businessProfile.name}!</span>
              </h1>
              <p className="text-gray-300 text-lg max-w-xl">
                Your AI marketing assistant is ready. Here&apos;s what&apos;s happening with your brand today.
              </p>
            </motion.div>
          </div>
          {/* Animated sparkle dots */}
          <div className="absolute top-6 right-6 flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-blue-400"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 2, delay: i * 0.4, repeat: Infinity }}
              />
            ))}
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickStats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              className={`relative group cursor-pointer rounded-2xl bg-black/30 backdrop-blur-xl border border-white/10 p-5 overflow-hidden hover:border-white/20 transition-all duration-300 shadow-lg ${stat.glow}`}
            >
              <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${stat.color} opacity-20 group-hover:opacity-30 transition-opacity duration-300 blur-xl`} />
              <div className="relative z-10">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 shadow-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Feature Cards with Images */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-bold text-white">Your Marketing Suite</h2>
            <div className="flex items-center gap-2 text-blue-400 text-sm font-medium cursor-pointer hover:text-blue-300 transition-colors">
              <span>Explore All</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featureCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 + index * 0.15 }}
                className="group relative rounded-2xl overflow-hidden cursor-pointer border border-white/10 hover:border-white/20 transition-all duration-300"
                style={{ minHeight: '280px' }}
              >
                <img
                  src={card.image}
                  alt={card.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${card.gradient} via-gray-900/60 to-transparent`} />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/95 via-gray-900/40 to-transparent" />
                <div className="relative z-10 h-full flex flex-col justify-between p-5" style={{ minHeight: '280px' }}>
                  <div>
                    <span className={`${card.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full inline-block`}>
                      {card.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{card.title}</h3>
                    <p className="text-gray-300 text-sm leading-relaxed">{card.description}</p>
                    <div className="flex items-center gap-2 mt-4 text-white/80 text-sm font-medium group-hover:text-white transition-colors">
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Marketing Insights Ticker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="rounded-2xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border border-white/10 p-5"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">Marketing Pro Tips</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {marketingTips.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.8 + index * 0.1 }}
                className="flex items-start gap-3 bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all duration-200 cursor-pointer"
              >
                <item.icon className={`w-5 h-5 ${item.color} mt-0.5 flex-shrink-0`} />
                <p className="text-gray-300 text-sm leading-relaxed">{item.tip}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
        >
          <h2 className="text-2xl font-bold text-white mb-5">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 hover:border-blue-500/30 transition-all duration-300 overflow-hidden">
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-blue-500/10 group-hover:bg-blue-500/20 transition-all duration-300 blur-lg" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Generate Content Calendar</h3>
                <p className="text-gray-400 text-sm">Get AI-powered content ideas for the week</p>
              </div>
            </button>

            <button className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 hover:border-purple-500/30 transition-all duration-300 overflow-hidden">
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-purple-500/10 group-hover:bg-purple-500/20 transition-all duration-300 blur-lg" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Create Captions</h3>
                <p className="text-gray-400 text-sm">Generate ready-to-use captions with hashtags</p>
              </div>
            </button>

            <button className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 hover:border-orange-500/30 transition-all duration-300 overflow-hidden">
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-orange-500/10 group-hover:bg-orange-500/20 transition-all duration-300 blur-lg" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center mb-4 shadow-lg shadow-orange-500/20">
                  <CalendarDays className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Festival Campaigns</h3>
                <p className="text-gray-400 text-sm">Plan campaigns for upcoming festivals</p>
              </div>
            </button>
          </div>
        </motion.div>

        {/* Bottom spacer */}
        <div className="h-8" />
      </div>
    </div>
  );
}

export default function Home() {
  const [showIntro, setShowIntro] = useState(true);
  const [currentState, setCurrentState] = useState<AppState>('landing');
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);

  const handleOnboardingComplete = (data: OnboardingData) => {
    setOnboardingData(data);
    setCurrentState('profile');
  };

  const handleProfileComplete = (profile: BusinessProfile) => {
    setBusinessProfile(profile);
    setCurrentState('dashboard');
  };

  const handleBackToLanding = () => {
    setCurrentState('landing');
    setOnboardingData(null);
    setBusinessProfile(null);
  };

  if (showIntro) {
    return <IntroAnimation onComplete={() => setShowIntro(false)} />;
  }

  if (currentState === 'onboarding') {
    return <OnboardingForm onComplete={handleOnboardingComplete} />;
  }

  if (currentState === 'profile' && onboardingData) {
    return <ProfileGenerator onboardingData={onboardingData} onComplete={handleProfileComplete} />;
  }

  if (currentState === 'dashboard' && businessProfile) {
    return <Dashboard businessProfile={businessProfile} onBack={handleBackToLanding} />;
  }

  // Landing page
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden">
      {/* Floating gradient orbs */}
      <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
      <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center mb-6"
          >
            <Sparkles className="w-12 h-12 text-blue-400 mr-3" />
            <h1 className="text-5xl md:text-6xl font-bold gradient-text">
              NextMarketEra AI
            </h1>
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto"
          >
            Zero-Touch Growth Operating System for Indian Small Businesses
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <button
              onClick={() => setCurrentState('onboarding')}
              className="premium-button text-lg px-8 py-4 text-xl"
            >
              Get Started Free
              <Sparkles className="w-6 h-6 ml-2" />
            </button>
            <p className="text-gray-400 mt-4">
              No credit card required • Setup in 2 minutes
            </p>
          </motion.div>
        </div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16"
        >
          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <span className="text-blue-400 text-xl">🎯</span>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">AI Business Profile</h3>
            <p className="text-gray-300">
              Get a complete AI-generated business profile with target audience, USPs, and content strategy
            </p>
          </div>

          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <span className="text-purple-400 text-xl">📅</span>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">Weekly Content Planner</h3>
            <p className="text-gray-300">
              Auto-generated 7-day content calendar with platform-specific posts and best times
            </p>
          </div>

          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <span className="text-green-400 text-xl">🎉</span>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">Festival Campaigns</h3>
            <p className="text-gray-300">
              India-first festival awareness with countdown timers and campaign ideas
            </p>
          </div>

          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center">
                <span className="text-pink-400 text-xl">✍️</span>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">AI Caption Generator</h3>
            <p className="text-gray-300">
              Generate ready-to-use captions with hashtags and CTAs in seconds
            </p>
          </div>

          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <span className="text-yellow-400 text-xl">📊</span>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">Performance Analytics</h3>
            <p className="text-gray-300">
              Track metrics, get AI insights, and optimize your marketing strategy
            </p>
          </div>

          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <span className="text-cyan-400 text-xl">🚀</span>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">Ad Recommendations</h3>
            <p className="text-gray-300">
              AI-powered ad strategy suggestions with budget allocation insights
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
