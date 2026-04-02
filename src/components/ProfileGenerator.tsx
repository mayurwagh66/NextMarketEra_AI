'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Building2, Users, Target, Palette, Globe, CheckCircle, Copy, Download } from 'lucide-react';
import { BusinessProfile } from '@/types';
import { generateBusinessProfile } from '@/lib/ai';
import { exportBusinessProfileToPDF } from '@/utils/pdf-export';

interface ProfileGeneratorProps {
  onboardingData: any;
  onComplete: (profile: BusinessProfile) => void;
}

export default function ProfileGenerator({ onboardingData, onComplete }: ProfileGeneratorProps) {
  const [profile, setProfile] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const sections = [
    { key: 'summary', title: 'Business Summary', icon: Building2 },
    { key: 'audiencePersona', title: 'Target Audience', icon: Users },
    { key: 'uniqueSellingPoints', title: 'Unique Selling Points', icon: Target },
    { key: 'brandTone', title: 'Brand Voice', icon: Palette },
    { key: 'contentPillars', title: 'Content Pillars', icon: Globe },
    { key: 'campaignStrategy', title: 'Campaign Strategy', icon: Sparkles },
  ];

  useEffect(() => {
    generateProfile();
  }, []);

  const generateProfile = async () => {
    setIsGenerating(true);
    try {
      const generatedProfile = await generateBusinessProfile(onboardingData);
      setProfile(generatedProfile);
    } catch (error) {
      console.error('Error generating profile:', error);
      // Fallback profile
      setProfile({
        summary: `${onboardingData.businessName} is a leading ${onboardingData.category} business dedicated to providing exceptional products and services.`,
        audiencePersona: onboardingData.targetAudience,
        uniqueSellingPoints: ['Quality service', 'Customer focus', 'Competitive pricing'],
        brandTone: onboardingData.tone,
        contentPillars: ['Product highlights', 'Customer stories', 'Industry tips', 'Behind the scenes'],
        campaignStrategy: 'Focus on building brand awareness through consistent, valuable content.'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const exportProfile = async () => {
    try {
      const exported = await exportBusinessProfileToPDF(onboardingData.businessName, profile);
      if (!exported) {
        throw new Error('PDF export failed');
      }
    } catch (error) {
      console.error('Failed to export PDF:', error);
      // Fallback to text export
      const profileText = `
Business Profile: ${onboardingData.businessName}

${sections.map(section => {
  const content = profile?.[section.key];
  if (Array.isArray(content)) {
    return `${section.title}:\n${content.map((item, index) => `${index + 1}. ${item}`).join('\n')}`;
  }
  return `${section.title}:\n${content}`;
}).join('\n\n')}
    `.trim();

      const blob = new Blob([profileText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${onboardingData.businessName.replace(/\s+/g, '_')}_Profile.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const completeSetup = () => {
    const businessProfile: BusinessProfile = {
      id: Math.random().toString(36).substr(2, 9),
      name: onboardingData.businessName,
      category: onboardingData.category,
      description: onboardingData.description,
      targetAudience: profile?.audiencePersona || onboardingData.targetAudience,
      goals: onboardingData.goals,
      tone: onboardingData.tone,
      website: onboardingData.website,
      uniqueSellingPoints: profile?.uniqueSellingPoints || [],
      contentPillars: profile?.contentPillars || [],
      campaignStrategy: profile?.campaignStrategy || '',
      createdAt: new Date(),
    };
    onComplete(businessProfile);
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden flex items-center justify-center">
        <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
        <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
        
        <div className="relative z-10 text-center">
          <div className="flex items-center justify-center mb-6">
            <Sparkles className="w-12 h-12 text-blue-400 animate-pulse" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Creating Your AI Business Profile</h2>
          <p className="text-gray-300 mb-8">Our AI is analyzing your business and generating personalized insights...</p>
          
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
      
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-400 mr-2" />
            <h1 className="text-4xl font-bold gradient-text">Your AI Business Profile</h1>
          </div>
          <p className="text-gray-300 text-lg">
            Here's your personalized marketing intelligence
          </p>
        </div>

        {/* Export buttons */}
        <div className="flex justify-center space-x-4 mb-8">
          <button
            onClick={exportProfile}
            className="premium-button flex items-center space-x-2"
          >
            <Download className="w-5 h-5" />
            <span>Export Profile</span>
          </button>
        </div>

        {/* Profile sections */}
        <div id="business-profile-content" className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <AnimatePresence>
            {sections.map((section, index) => (
              <motion.div
                key={section.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="premium-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <section.icon className="w-6 h-6 text-blue-400" />
                    <h3 className="text-xl font-semibold text-white">{section.title}</h3>
                  </div>
                  <button
                    onClick={() => copyToClipboard(
                      Array.isArray(profile?.[section.key]) 
                        ? profile?.[section.key].join('\n')
                        : profile?.[section.key] || '',
                      section.key
                    )}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {copiedSection === section.key ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <Copy className="w-5 h-5" />
                    )}
                  </button>
                </div>
                
                <div className="text-gray-300">
                  {Array.isArray(profile?.[section.key]) ? (
                    <ul className="space-y-2">
                      {profile?.[section.key].map((item: string, itemIndex: number) => (
                        <li key={itemIndex} className="flex items-start space-x-2">
                          <span className="text-blue-400 mt-1">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="typewriter-text">
                      {profile?.[section.key] || 'Generating...'}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Complete button */}
        <div className="text-center">
          <button
            onClick={completeSetup}
            className="premium-button text-lg px-8 py-4"
          >
            Continue to Dashboard
            <Sparkles className="w-6 h-6 ml-2" />
          </button>
          <p className="text-gray-400 mt-4">
            Start exploring your AI-powered marketing features
          </p>
        </div>
      </div>
    </div>
  );
}
