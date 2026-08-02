import { NextRequest, NextResponse } from 'next/server';
import { analyzeMealImage } from '@/lib/openai';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, mimeType } = body;

    if (!image || !mimeType) {
      return NextResponse.json(
        { error: 'Missing image data or MIME type' },
        { status: 400 }
      );
    }

    // Check for API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to your .env.local file.' },
        { status: 500 }
      );
    }

    const result = await analyzeMealImage(image, mimeType);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Meal analysis error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to analyze meal' },
      { status: 500 }
    );
  }
}
