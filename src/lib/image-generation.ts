import { ImageGenerationOptions } from '@/types';

// DALL·E 3 Integration
export async function generateDalleImage(
  prompt: string,
  options: ImageGenerationOptions
): Promise<{ imageUrl: string; imagePrompt: string }> {
  try {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt: enhancePrompt(prompt, options),
        n: 1,
        size: options.aspectRatio === '1:1' ? '1024x1024' : 
              options.aspectRatio === '4:5' ? '1024x1280' : 
              options.aspectRatio === '16:9' ? '1792x1024' : '1024x1792',
        quality: options.quality === 'high' ? 'hd' : 'standard',
        style: options.style === 'realistic' ? 'natural' : 'vivid'
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to generate image');
    }

    return {
      imageUrl: data.data[0].url,
      imagePrompt: enhancePrompt(prompt, options)
    };
  } catch (error) {
    console.error('DALL·E generation error:', error);
    throw error;
  }
}

// Stable Diffusion Integration
export async function generateStableDiffusionImage(
  prompt: string,
  options: ImageGenerationOptions
): Promise<{ imageUrl: string; imagePrompt: string }> {
  try {
    const response = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.STABILITY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text_prompts: [
          {
            text: enhancePrompt(prompt, options),
            weight: 1
          }
        ],
        cfg_scale: 7,
        height: options.aspectRatio === '1:1' ? 1024 : 
                options.aspectRatio === '4:5' ? 1280 : 
                options.aspectRatio === '16:9' ? 1024 : 1792,
        width: options.aspectRatio === '1:1' ? 1024 : 
               options.aspectRatio === '4:5' ? 1024 : 
               options.aspectRatio === '16:9' ? 1792 : 1024,
        samples: 1,
        steps: options.quality === 'high' ? 50 : 30
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to generate image');
    }

    // Convert base64 to image URL
    const base64Image = data.artifacts[0].base64;
    const imageUrl = `data:image/png;base64,${base64Image}`;

    return {
      imageUrl,
      imagePrompt: enhancePrompt(prompt, options)
    };
  } catch (error) {
    console.error('Stable Diffusion generation error:', error);
    throw error;
  }
}

// Hugging Face Spaces - Free Option
export async function generateHuggingFaceImage(
  prompt: string,
  options: ImageGenerationOptions
): Promise<{ imageUrl: string; imagePrompt: string }> {
  try {
    const enhancedPrompt = enhancePrompt(prompt, options);
    
    // Using Stable Diffusion 2.1 from Hugging Face (free)
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (process.env.HUGGINGFACE_API_KEY) {
      headers['Authorization'] = `Bearer ${process.env.HUGGINGFACE_API_KEY}`;
    }

    const response = await fetch(
      `https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2-1`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          inputs: enhancedPrompt,
          parameters: {
            width: options.aspectRatio === '1:1' ? 512 : 
                   options.aspectRatio === '4:5' ? 512 : 
                   options.aspectRatio === '16:9' ? 768 : 512,
            height: options.aspectRatio === '1:1' ? 512 : 
                    options.aspectRatio === '4:5' ? 640 : 
                    options.aspectRatio === '16:9' ? 512 : 768,
            num_inference_steps: options.quality === 'high' ? 50 : 25,
            guidance_scale: 7.5,
            negative_prompt: 'blurry, low quality, distorted, text, watermark'
          }
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to generate image');
    }

    // Convert blob to base64
    const blob = await response.blob();
    const imageUrl = URL.createObjectURL(blob);

    return {
      imageUrl,
      imagePrompt: enhancedPrompt
    };
  } catch (error) {
    console.error('Hugging Face generation error:', error);
    throw error;
  }
}

// Pollinations AI - Completely Free (no API key)
export async function generatePollinationsImage(
  prompt: string,
  options: ImageGenerationOptions
): Promise<{ imageUrl: string; imagePrompt: string }> {
  try {
    const enhancedPrompt = enhancePrompt(prompt, options);
    
    // Pollinations - completely free, no API key needed
    const width = options.aspectRatio === '1:1' ? 512 : 
                 options.aspectRatio === '4:5' ? 512 : 
                 options.aspectRatio === '16:9' ? 768 : 512;
    const height = options.aspectRatio === '1:1' ? 512 : 
                  options.aspectRatio === '4:5' ? 640 : 
                  options.aspectRatio === '16:9' ? 512 : 768;
    
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=${width}&height=${height}&seed=${Date.now()}`;

    return {
      imageUrl,
      imagePrompt: enhancedPrompt
    };
  } catch (error) {
    console.error('Pollinations generation error:', error);
    throw error;
  }
}
export async function generateReplicateImage(
  prompt: string,
  options: ImageGenerationOptions
): Promise<{ imageUrl: string; imagePrompt: string }> {
  try {
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: 'ac732df83cea7fff18b8472768c88ad041fa750ff7682a21affe81863cbe77e4', // SDXL
        input: {
          prompt: enhancePrompt(prompt, options),
          width: options.aspectRatio === '1:1' ? 1024 : 
                 options.aspectRatio === '4:5' ? 1024 : 
                 options.aspectRatio === '16:9' ? 1792 : 1024,
          height: options.aspectRatio === '1:1' ? 1024 : 
                  options.aspectRatio === '4:5' ? 1280 : 
                  options.aspectRatio === '16:9' ? 1024 : 1792,
          num_outputs: 1,
          num_inference_steps: options.quality === 'high' ? 50 : 30,
          guidance_scale: 7.5
        }
      }),
    });

    const prediction = await response.json();
    
    // Poll for completion
    let imageUrl = '';
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
        headers: {
          'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
        },
      });

      const status = await statusResponse.json();
      
      if (status.status === 'succeeded') {
        imageUrl = status.output[0];
        break;
      } else if (status.status === 'failed') {
        throw new Error('Image generation failed');
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }

    return {
      imageUrl,
      imagePrompt: enhancePrompt(prompt, options)
    };
  } catch (error) {
    console.error('Replicate generation error:', error);
    throw error;
  }
}

// Enhance prompt based on style and options
export function enhancePrompt(basePrompt: string, options: ImageGenerationOptions): string {
  const stylePrompts = {
    realistic: `photorealistic, professional photography, high resolution, detailed, studio lighting, clean background`,
    artistic: `artistic interpretation, creative, expressive, vibrant colors, artistic composition, creative direction`,
    minimalist: `minimalist design, clean lines, simple composition, ample negative space, modern aesthetic`,
    vibrant: `colorful and vibrant, bold colors, dynamic composition, eye-catching, energetic, vivid`,
    professional: `corporate style, professional setting, business context, clean aesthetic, polished, sophisticated`
  };

  const qualityPrompts = {
    standard: 'good quality',
    high: 'ultra high quality, 4K, detailed, sharp focus, professional grade'
  };

  const aspectPrompts = {
    '1:1': 'square format, perfect for Instagram',
    '4:5': 'portrait format, mobile optimized',
    '16:9': 'landscape format, widescreen',
    '9:16': 'vertical format, story format'
  };

  return `${basePrompt}, ${stylePrompts[options.style]}, ${qualityPrompts[options.quality]}, ${aspectPrompts[options.aspectRatio]}. Marketing content, social media ready, professional quality`;
}

// Main image generation function with fallback
export async function generateImage(
  prompt: string,
  options: ImageGenerationOptions,
  provider: 'dalle' | 'stable-diffusion' | 'replicate' | 'huggingface' | 'pollinations' = 'huggingface'
): Promise<{ imageUrl: string; imagePrompt: string }> {
  try {
    switch (provider) {
      case 'dalle':
        if (!process.env.OPENAI_API_KEY) {
          console.warn('OpenAI API key not found, falling back to free option');
          return await generateHuggingFaceImage(prompt, options);
        }
        return await generateDalleImage(prompt, options);
      
      case 'stable-diffusion':
        if (!process.env.STABILITY_API_KEY) {
          console.warn('Stability API key not found, falling back to free option');
          return await generateHuggingFaceImage(prompt, options);
        }
        return await generateStableDiffusionImage(prompt, options);
      
      case 'replicate':
        if (!process.env.REPLICATE_API_TOKEN) {
          console.warn('Replicate API token not found, falling back to free option');
          return await generateHuggingFaceImage(prompt, options);
        }
        return await generateReplicateImage(prompt, options);
      
      case 'huggingface':
        return await generateHuggingFaceImage(prompt, options);
      
      case 'pollinations':
        return await generatePollinationsImage(prompt, options);
      
      default:
        return await generateHuggingFaceImage(prompt, options);
    }
  } catch (error) {
    console.error('Image generation failed, trying free fallback:', error);
    try {
      return await generatePollinationsImage(prompt, options);
    } catch (fallbackError) {
      console.error('All image generation failed, using placeholder:', fallbackError);
      return generatePlaceholderImage(prompt, options);
    }
  }
}

// Placeholder image fallback
function generatePlaceholderImage(prompt: string, options: ImageGenerationOptions): Promise<{ imageUrl: string; imagePrompt: string }> {
  const imagePrompt = enhancePrompt(prompt, options);
  const imageUrl = `https://picsum.photos/800/800?random=${Date.now()}`;
  
  return Promise.resolve({
    imageUrl,
    imagePrompt
  });
}
