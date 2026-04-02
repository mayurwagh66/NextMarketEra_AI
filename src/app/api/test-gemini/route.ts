import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
    
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "API key is missing",
        apiKey: "Key missing"
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Test with different models (newest first)
    const models = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'];
    
    for (const modelName of models) {
      try {
        console.log(`Testing model: ${modelName}`);
        
        const response = await ai.models.generateContent({
          model: modelName,
          contents: "Hello, say 'test successful' if you can read this",
        });

        const text = response.text ?? '';
        
        return NextResponse.json({
          success: true,
          model: modelName,
          response: text,
          message: `Model ${modelName} works!`
        });
      } catch (modelError) {
        console.error(`Model ${modelName} failed:`, modelError);
        continue;
      }
    }
    
    return NextResponse.json({
      success: false,
      error: "No Gemini models worked",
      testedModels: models,
      apiKey: "Key exists but models failed"
    });
    
  } catch (error) {
    console.error('Gemini API test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
