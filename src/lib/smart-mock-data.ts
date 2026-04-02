// Enhanced mock data generator without API dependency
export function generateSmartBusinessProfile(data: {
  name: string;
  category: string;
  description: string;
  targetAudience: string;
  goals: string[];
  tone: string;
}) {
  const businessTemplates = {
    'Retail': {
      summary: `${data.name} is a premier ${data.category} destination offering carefully curated products and exceptional customer service to ${data.targetAudience}.`,
      audiencePersona: `${data.targetAudience} who value quality, authenticity, and personalized shopping experiences.`,
      uniqueSellingPoints: [
        'Handpicked product selection with quality assurance',
        'Personalized customer service and expert advice',
        'Competitive pricing with regular special offers',
        'Convenient location and flexible shopping hours'
      ],
      contentPillars: [
        'Product showcases and new arrivals',
        'Customer testimonials and success stories',
        'Behind-the-scenes of product sourcing',
        'Seasonal promotions and shopping tips'
      ]
    },
    'Food & Beverage': {
      summary: `${data.name} is a distinguished ${data.category} establishment dedicated to delivering exceptional culinary experiences to ${data.targetAudience}.`,
      audiencePersona: `${data.targetAudience} who appreciate quality ingredients, innovative flavors, and memorable dining experiences.`,
      uniqueSellingPoints: [
        'Fresh, locally-sourced ingredients',
        'Innovative menu with seasonal specialties',
        'Exceptional service and ambiance',
        'Catering and special event services'
      ],
      contentPillars: [
        'Menu highlights and chef specials',
        'Behind-the-scenes kitchen stories',
        'Customer dining experiences',
        'Seasonal ingredients and recipes'
      ]
    },
    'Services': {
      summary: `${data.name} is a professional ${data.category} service provider committed to delivering exceptional value and results to ${data.targetAudience}.`,
      audiencePersona: `${data.targetAudience} seeking reliable, professional services with proven expertise and customer satisfaction.`,
      uniqueSellingPoints: [
        'Professional expertise and industry experience',
        'Customized solutions for specific needs',
        'Competitive pricing with transparent quotes',
        'Timely delivery and excellent support'
      ],
      contentPillars: [
        'Service expertise and case studies',
        'Client success stories and testimonials',
        'Industry insights and tips',
        'Service process and quality assurance'
      ]
    },
    'Technology': {
      summary: `${data.name} is an innovative ${data.category} technology company providing cutting-edge solutions to ${data.targetAudience}.`,
      audiencePersona: `${data.targetAudience} looking for reliable, scalable, and innovative technology solutions.`,
      uniqueSellingPoints: [
        'Latest technology and innovation',
        'Scalable solutions for growing businesses',
        'Expert technical support and consultation',
        'Competitive pricing with flexible plans'
      ],
      contentPillars: [
        'Technology insights and trends',
        'Product features and benefits',
        'Customer success stories',
        'Technical tips and best practices'
      ]
    },
    'Fashion': {
      summary: `${data.name} is a stylish ${data.category} fashion destination offering trendy and quality apparel to ${data.targetAudience}.`,
      audiencePersona: `${data.targetAudience} who value style, quality, and the latest fashion trends.`,
      uniqueSellingPoints: [
        'Latest fashion trends and collections',
        'Quality materials and craftsmanship',
        'Personalized styling advice',
        'Regular new arrivals and promotions'
      ],
      contentPillars: [
        'Fashion trends and style guides',
        'New arrivals and collection highlights',
        'Customer styling stories',
        'Behind-the-scenes design process'
      ]
    }
  };

  const template = businessTemplates[data.category as keyof typeof businessTemplates] || businessTemplates['Services'];
  
  return {
    summary: template.summary,
    audiencePersona: template.audiencePersona,
    uniqueSellingPoints: template.uniqueSellingPoints,
    brandTone: data.tone,
    contentPillars: template.contentPillars,
    campaignStrategy: `Focus on building brand awareness through consistent, valuable content that resonates with ${data.targetAudience}. Emphasize quality, reliability, and the unique value proposition that sets ${data.name} apart in the ${data.category} market.`
  };
}

export function generateSmartContentCalendar(profile: any) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const platforms = ['Instagram', 'Facebook', 'LinkedIn', 'Twitter'];
  const postTypes = ['Reel', 'Carousel', 'Story', 'Post'];
  const times = ['6:00 PM', '1:00 PM', '9:00 AM', '12:00 PM', '7:00 PM', '8:00 PM', '10:00 AM'];
  const goals = ['engagement', 'sales', 'reach', 'awareness', 'leads', 'traffic', 'conversion'];
  
  const contentIdeas = [
    `Discover our latest ${profile.contentPillars?.[0]?.toLowerCase() || 'products'} that are making waves in the industry!`,
    `Behind the scenes: How we ${profile.contentPillars?.[1]?.toLowerCase() || 'create value'} for our amazing customers.`,
    `Customer spotlight: See why ${profile.audiencePersona || 'our clients'} love working with us!`,
    `Expert tip: The secret to perfect ${profile.contentPillars?.[2]?.toLowerCase() || 'results'} revealed!`,
    `Weekend special: Limited time offers on our most popular ${profile.contentPillars?.[3]?.toLowerCase() || 'services'}!`,
    `Meet the team: The faces behind your favorite ${profile.contentPillars?.[0]?.toLowerCase() || 'products'}.`,
    `Success story: How we helped a customer achieve their goals with our ${profile.contentPillars?.[1]?.toLowerCase() || 'solutions'}.`
  ];

  const hashtags = [
    ['#business', '#growth', '#success', '#innovation', '#quality'],
    ['#customers', '#excellence', '#service', '#results', '#trusted'],
    ['#trending', '#quality', '#experience', '#premium', '#value'],
    ['#expertise', '#professional', '#reliable', '#results', '#trusted'],
    ['#special', '#limited', '#offer', '#discount', '#deals'],
    ['#team', '#culture', '#behindthescenes', '#people', '#family'],
    ['#success', '#story', '#testimonials', '#reviews', '#satisfaction']
  ];

  return Array.from({ length: 7 }, (_, i) => ({
    day: days[i],
    platform: platforms[i % 4],
    postType: postTypes[i % 4],
    caption: contentIdeas[i],
    hashtags: hashtags[i],
    bestTime: times[i % 7],
    goal: goals[i % 7]
  }));
}

export function generateSmartCaptions(productDetails: string, tone: string) {
  const captionTemplates = {
    'Professional': [
      {
        text: `Introducing our premium ${productDetails}. Engineered for excellence and designed to deliver exceptional results for discerning professionals.`,
        hashtags: ['#premium', '#professional', '#quality', '#excellence', '#results'],
        cta: 'Contact us for a consultation and elevate your standards.'
      },
      {
        text: `Experience the difference with our ${productDetails}. Crafted with precision and backed by our commitment to quality assurance.`,
        hashtags: ['#experience', '#quality', '#precision', '#craftsmanship', '#reliable'],
        cta: 'Schedule a demonstration and discover superior performance.'
      },
      {
        text: `Why choose our ${productDetails}? Because excellence is not just a goal, it is our standard. Trusted by professionals worldwide.`,
        hashtags: ['#trusted', '#excellence', '#worldwide', '#standards', '#professional'],
        cta: 'Join our community of satisfied clients today.'
      }
    ],
    'Casual': [
      {
        text: `Check out our amazing ${productDetails}! We are super excited to share this with you - it is going to make your life so much easier!`,
        hashtags: ['#exciting', '#new', '#awesome', '#easy', '#lifestyle'],
        cta: 'Grab yours now and thank us later!'
      },
      {
        text: `OMG! You have to see this ${productDetails}. We have been working on it forever and it is finally ready - you are going to love it!`,
        hashtags: ['#finally', '#loveit', '#worththewait', '#amazing', '#musthave'],
        cta: 'Get yours before they are all gone!'
      },
      {
        text: `Hey everyone! Just dropped our new ${productDetails} and honestly, it is pretty awesome. Perfect for making your daily routine better!`,
        hashtags: ['#newarrival', '#daily', '#better', '#routine', '#awesome'],
        cta: 'Try it out and let us know what you think!'
      }
    ],
    'Friendly': [
      {
        text: `We are so excited to introduce our new ${productDetails}! Made with love and care, just for our amazing customers like you!`,
        hashtags: ['#excited', '#new', '#love', '#care', '#customers'],
        cta: 'Come say hi and check it out! We would love to see you!'
      },
      {
        text: `Guess what just arrived? Our beautiful ${productDetails}! We cannot wait for you to experience the magic we have created!`,
        hashtags: ['#beautiful', '#magic', '#experience', '#special', '#unique'],
        cta: 'Visit us today and let us show you something wonderful!'
      },
      {
        text: `Our heart and soul went into creating this ${productDetails}. We truly believe it will bring joy and value to your life!`,
        hashtags: ['#heartandsoul', '#joy', '#value', '#passion', '#dedication'],
        cta: 'Let us be part of your journey - try it today!'
      }
    ],
    'Bold': [
      {
        text: `STOP what you are doing! Our revolutionary ${productDetails} is here to change everything you thought you knew about excellence!`,
        hashtags: ['#revolutionary', '#gamechanger', '#bold', '#unstoppable', '#powerful'],
        cta: 'Do not wait - be among the first to experience the future!'
      },
      {
        text: `WARNING: Our ${productDetails} may cause extreme satisfaction and results. Side effects include success and admiration!`,
        hashtags: ['#warning', '#satisfaction', '#results', '#success', '#admiration'],
        cta: 'Dare to be different. Click now and transform everything!'
      },
      {
        text: `BREAKING: The ${productDetails} everyone is talking about is finally here! This is not just a product, it is a movement!`,
        hashtags: ['#breaking', '#movement', '#trending', '#viral', '#musthave'],
        cta: 'Join the revolution or get left behind. Your choice!'
      }
    ]
  };

  return captionTemplates[tone as keyof typeof captionTemplates] || captionTemplates['Professional'];
}

export function generateSmartFestivalCampaigns(festival: string, businessCategory: string) {
  const campaignTemplates: Record<string, any[]> = {
    'Diwali': [
      {
        name: `${festival} Sparkle Campaign`,
        description: `Create a vibrant ${festival} celebration for ${businessCategory} with special Diwali offers, traditional decorations, and festive promotions that capture the spirit of the festival of lights.`,
        targetAudience: 'Families, young professionals, and festival shoppers looking for special Diwali deals',
        platform: 'Instagram',
        contentType: 'Carousel',
        creativeAngle: 'Transform your space with the glow of Diwali — showcase products lit by diyas and sparklers for a magical festive feel.',
        cta: '🪔 Shop Diwali Collection — Flat 40% Off!',
        tags: ['#Sales', '#Seasonal', '#Branding'],
        outcome: 'Increase sales by 40% during the Diwali season',
        budget: 'high'
      },
      {
        name: `${festival} Light Up Your Business`,
        description: `Develop a digital campaign featuring ${businessCategory} products with Diwali themes, including rangoli-inspired designs and traditional elements that connect emotionally.`,
        targetAudience: 'Social media followers and local community members',
        platform: 'Instagram',
        contentType: 'Reel',
        creativeAngle: 'A time-lapse Reel of rangoli art transforming into your product — visually mesmerizing and highly shareable.',
        cta: '✨ Tag someone you want to gift this Diwali!',
        tags: ['#Engagement', '#Viral', '#Community'],
        outcome: 'Boost engagement by 60% with festive content',
        budget: 'medium'
      },
      {
        name: `${festival} Community Celebration`,
        description: `Host a special ${festival} event or workshop for ${businessCategory} customers, featuring traditional activities, product demos, and exclusive in-store festive experiences.`,
        targetAudience: 'Local families and community members',
        platform: 'WhatsApp',
        contentType: 'Story',
        creativeAngle: 'Invite-only Diwali celebration — create exclusivity with WhatsApp broadcast lists and personal invites.',
        cta: '🎉 RSVP Now — Limited Spots Available!',
        tags: ['#Community', '#Loyalty', '#Branding'],
        outcome: 'Build brand loyalty and community engagement',
        budget: 'high'
      }
    ],
    'Holi': [
      {
        name: `${festival} Color Splash Campaign`,
        description: `Create a colorful ${festival} marketing campaign for ${businessCategory} with vibrant visuals, special offers, and social media challenges that drive user participation.`,
        targetAudience: 'Young adults, families, and festival enthusiasts aged 18-35',
        platform: 'Instagram',
        contentType: 'Reel',
        creativeAngle: 'Slow-motion color splash Reel featuring your product — the colors reveal the product in a dramatic, viral-worthy moment.',
        cta: '🎨 Share your Holi look & Win Prizes!',
        tags: ['#Viral', '#UGC', '#Engagement'],
        outcome: 'Increase brand awareness by 50% during Holi season',
        budget: 'medium'
      },
      {
        name: `${festival} Play Safe, Shop Smart`,
        description: `Develop educational content about ${festival} safety while promoting ${businessCategory} products in a festive context. Build trust through value-first content.`,
        targetAudience: 'Parents, health-conscious consumers, and community members',
        platform: 'Facebook',
        contentType: 'Carousel',
        creativeAngle: 'Infographic carousel: "5 Holi Safety Tips" branded with your logo — builds trust while subtly promoting products.',
        cta: '💚 Share this with your family & friends!',
        tags: ['#Awareness', '#Community', '#Branding'],
        outcome: 'Establish brand as responsible and caring',
        budget: 'low'
      },
      {
        name: `${festival} Rainbow Offers`,
        description: `Create a multi-day ${festival} promotion with different color-themed deals each day for ${businessCategory} customers. Each day unlocks a new color and discount.`,
        targetAudience: 'Social media followers and repeat customers',
        platform: 'WhatsApp',
        contentType: 'Story',
        creativeAngle: 'Daily WhatsApp Status with a new color reveal + exclusive deal code — creates FOMO and daily check-in habit.',
        cta: '🌈 Today is YELLOW Day — Use code HOLI30!',
        tags: ['#Sales', '#Engagement', '#Seasonal'],
        outcome: 'Drive daily engagement and sales',
        budget: 'medium'
      }
    ],
    'Christmas': [
      {
        name: `${festival} Joy Campaign`,
        description: `Launch a festive ${festival} campaign for ${businessCategory} with holiday-themed content, special offers, and curated gift guides that simplify holiday shopping.`,
        targetAudience: 'Families, gift shoppers, and holiday enthusiasts',
        platform: 'Instagram',
        contentType: 'Carousel',
        creativeAngle: 'A beautiful gift guide carousel — "Gifts Under ₹500, ₹1000, ₹2000" — practical, shareable, and drives direct sales.',
        cta: '🎁 Shop the Gift Guide — Free Gift Wrapping!',
        tags: ['#Sales', '#Seasonal', '#Branding'],
        outcome: 'Increase sales by 35% during Christmas season',
        budget: 'high'
      },
      {
        name: `${festival} Countdown Specials`,
        description: `Create a 12-day ${festival} countdown campaign with daily deals and content for ${businessCategory} products. Each day reveals a surprise offer.`,
        targetAudience: 'Existing customers and new prospects',
        platform: 'Instagram',
        contentType: 'Story',
        creativeAngle: '12 Days of Christmas Stories — daily countdown sticker with a new deal revealed each morning. Builds anticipation.',
        cta: '⏰ Don\'t miss today\'s deal — Only 24 hours!',
        tags: ['#Sales', '#Engagement', '#Loyalty'],
        outcome: 'Build anticipation and drive daily traffic',
        budget: 'medium'
      },
      {
        name: `${festival} Giving Spirit`,
        description: `Develop a ${festival} charity campaign for ${businessCategory} that combines sales with charitable giving. For every purchase, a portion goes to local community support.`,
        targetAudience: 'Socially conscious consumers and community members',
        platform: 'Facebook',
        contentType: 'Post',
        creativeAngle: '"Buy One, Give One" Christmas campaign — every purchase triggers a donation. Share impact stories to build emotional connection.',
        cta: '❤️ Buy & Give Back This Christmas!',
        tags: ['#Community', '#Branding', '#Awareness'],
        outcome: 'Enhance brand reputation and community goodwill',
        budget: 'medium'
      }
    ]
  };

  const defaultCampaigns = [
    {
      name: `${festival} Special Campaign`,
      description: `Create a vibrant ${festival} celebration campaign for ${businessCategory} businesses with special offers, festive content, and exciting promotions tailored to the occasion.`,
      targetAudience: 'Existing customers and festival shoppers',
      platform: 'Instagram',
      contentType: 'Reel',
      creativeAngle: `Capture the spirit of ${festival} with a behind-the-scenes Reel showing your team's festive preparations — authentic and engaging.`,
      cta: `🎉 Celebrate ${festival} with Us — Shop Now!`,
      tags: ['#Sales', '#Seasonal', '#Engagement'],
      outcome: 'Increase sales by 25% during festival season',
      budget: 'medium'
    },
    {
      name: `${festival} Content Series`,
      description: `Develop a series of engaging ${festival}-themed content posts showcasing ${businessCategory} products in festive settings. Build a consistent narrative across posts.`,
      targetAudience: 'Social media followers and local community',
      platform: 'Instagram',
      contentType: 'Carousel',
      creativeAngle: `A 5-slide storytelling carousel: "How ${festival} inspires our work" — blend culture with your brand story.`,
      cta: '💬 Tell us your favorite festival memory!',
      tags: ['#Engagement', '#Branding', '#UGC'],
      outcome: 'Boost engagement by 40% with festive content',
      budget: 'low'
    },
    {
      name: `${festival} Community Event`,
      description: `Host a special ${festival} event or workshop that brings together customers and showcases ${businessCategory} expertise with live demos and exclusive deals.`,
      targetAudience: 'Local community and potential customers',
      platform: 'WhatsApp',
      contentType: 'Story',
      creativeAngle: 'Exclusive WhatsApp invite with early-bird pricing — personal touch drives higher attendance and loyalty.',
      cta: '📲 Reply YES to Reserve Your Spot!',
      tags: ['#Community', '#Loyalty', '#LeadGen'],
      outcome: 'Build brand loyalty and community engagement',
      budget: 'high'
    }
  ];

  return campaignTemplates[festival] || defaultCampaigns;
}

