'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check, Sparkles, Building2, Users, Target, Palette, Globe } from 'lucide-react';
import { OnboardingData, BusinessProfile } from '@/types';
import { BUSINESS_CATEGORIES, MARKETING_GOALS, BRAND_TONES } from '@/lib/constants';

interface OnboardingFormProps {
  onComplete: (data: OnboardingData) => void;
}

export default function OnboardingForm({ onComplete }: OnboardingFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<OnboardingData>({
    businessName: '',
    category: '',
    description: '',
    targetAudience: '',
    goals: [],
    tone: '',
    website: '',
  });

  const steps = [
    {
      id: 'basic',
      title: 'Business Basics',
      icon: Building2,
      description: 'Tell us about your business',
    },
    {
      id: 'audience',
      title: 'Target Audience',
      icon: Users,
      description: 'Who are your customers?',
    },
    {
      id: 'goals',
      title: 'Marketing Goals',
      icon: Target,
      description: 'What do you want to achieve?',
    },
    {
      id: 'brand',
      title: 'Brand Identity',
      icon: Palette,
      description: 'Define your brand voice',
    },
    {
      id: 'online',
      title: 'Online Presence',
      icon: Globe,
      description: 'Connect your digital assets',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(formData);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateFormData = (updates: Partial<OnboardingData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const toggleGoal = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }));
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return formData.businessName && formData.category && formData.description;
      case 1:
        return formData.targetAudience;
      case 2:
        return formData.goals.length > 0;
      case 3:
        return formData.tone;
      case 4:
        return true; // Website is optional
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Business Name
              </label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => updateFormData({ businessName: e.target.value })}
                className="premium-input w-full"
                placeholder="Enter your business name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Business Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => updateFormData({ category: e.target.value })}
                className="premium-select w-full"
              >
                <option value="">Select a category</option>
                {BUSINESS_CATEGORIES.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Business Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => updateFormData({ description: e.target.value })}
                className="premium-textarea w-full"
                rows={4}
                placeholder="Describe what your business does, what products/services you offer, and what makes you unique..."
              />
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Target Audience
              </label>
              <textarea
                value={formData.targetAudience}
                onChange={(e) => updateFormData({ targetAudience: e.target.value })}
                className="premium-textarea w-full"
                rows={4}
                placeholder="Describe your ideal customer - age, location, interests, pain points, what they value..."
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-4">
                Marketing Goals (Select all that apply)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {MARKETING_GOALS.map(goal => (
                  <button
                    key={goal}
                    onClick={() => toggleGoal(goal)}
                    className={`p-3 rounded-lg text-left transition-all duration-200 ${
                      formData.goals.includes(goal)
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                        : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                    } border`}
                  >
                    <div className="flex items-center space-x-2">
                      {formData.goals.includes(goal) && (
                        <Check className="w-4 h-4 text-blue-400" />
                      )}
                      <span className="text-sm">{goal}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-4">
                Brand Tone
              </label>
              <div className="grid grid-cols-2 gap-3">
                {BRAND_TONES.map(tone => (
                  <button
                    key={tone}
                    onClick={() => updateFormData({ tone })}
                    className={`p-3 rounded-lg text-left transition-all duration-200 ${
                      formData.tone === tone
                        ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                        : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                    } border`}
                  >
                    <div className="flex items-center space-x-2">
                      {formData.tone === tone && (
                        <Check className="w-4 h-4 text-purple-400" />
                      )}
                      <span className="text-sm">{tone}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Website (Optional)
              </label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => updateFormData({ website: e.target.value })}
                className="premium-input w-full"
                placeholder="https://yourwebsite.com"
              />
              <p className="text-sm text-gray-400 mt-2">
                Help us understand your business better by sharing your website (if you have one)
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 relative overflow-hidden">
      {/* Floating gradient orbs */}
      <div className="floating-orb w-96 h-96 bg-blue-500/20 top-0 left-0"></div>
      <div className="floating-orb w-96 h-96 bg-purple-500/20 bottom-0 right-0" style={{ animationDelay: '3s' }}></div>
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-blue-400 mr-2" />
            <h1 className="text-4xl font-bold gradient-text">NextMarketEra AI</h1>
          </div>
          <p className="text-gray-300 text-lg">
            Let's set up your AI-powered marketing assistant
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    index <= currentStep
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                      : 'bg-white/10 text-gray-400'
                  }`}
                >
                  {index < currentStep ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <div className="ml-3 hidden sm:block">
                  <p className={`text-sm font-medium ${
                    index <= currentStep ? 'text-white' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-gray-500">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-12 h-0.5 ml-3 ${
                    index < currentStep ? 'bg-blue-500' : 'bg-white/10'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="premium-card max-w-2xl mx-auto"
        >
          <h2 className="text-2xl font-bold text-white mb-2">
            {steps[currentStep].title}
          </h2>
          <p className="text-gray-300 mb-6">{steps[currentStep].description}</p>
          
          {renderStepContent()}

          {/* Navigation buttons */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                currentStep === 0
                  ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleNext}
              disabled={!isStepValid()}
              className={`premium-button flex items-center space-x-2 ${
                !isStepValid() ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <span>{currentStep === steps.length - 1 ? 'Complete Setup' : 'Next'}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
