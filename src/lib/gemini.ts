import { GoogleGenerativeAI } from '@google/generative-ai';
import type { MealItem } from '@/types';

const ANALYSIS_PROMPT = `You are a nutrition expert AI. Analyze this meal photo and identify ALL food items visible.

For each food item, provide:
- food_name: The name of the food item
- quantity: Estimated portion size (e.g., "1 cup", "200g", "1 medium slice")
- calories: Estimated calories (kcal) for that portion
- protein_g: Estimated protein in grams
- carbs_g: Estimated carbohydrates in grams
- fat_g: Estimated fat in grams

Be specific with portion sizes. If you see a mixed dish (like a salad or stir-fry), break it down into its main components.

Respond ONLY with valid JSON in this exact format:
{
  "items": [
    {
      "food_name": "Grilled Chicken Breast",
      "quantity": "150g",
      "calories": 248,
      "protein_g": 46.5,
      "carbs_g": 0,
      "fat_g": 5.4
    }
  ],
  "confidence": 0.85,
  "description": "A brief description of the overall meal"
}

Important:
- Always return at least one item
- Use realistic nutritional values based on standard food databases
- Confidence should be between 0 and 1 (1 = very confident)
- Round nutritional values to 1 decimal place`;

export async function analyzeMealImage(base64Image: string, mimeType: string): Promise<{
  items: MealItem[];
  confidence: number;
  description: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const result = await model.generateContent([
    ANALYSIS_PROMPT,
    {
      inlineData: {
        data: base64Image,
        mimeType: mimeType,
      },
    },
  ]);

  const response = result.response;
  const text = response.text();

  // Extract JSON from the response (handle markdown code blocks)
  let jsonStr = text;
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }

  try {
    const parsed = JSON.parse(jsonStr);

    const items: MealItem[] = parsed.items.map((item: Record<string, unknown>) => ({
      food_name: String(item.food_name || 'Unknown Food'),
      quantity: String(item.quantity || '1 serving'),
      calories: Math.round(Number(item.calories) || 0),
      protein_g: Math.round((Number(item.protein_g) || 0) * 10) / 10,
      carbs_g: Math.round((Number(item.carbs_g) || 0) * 10) / 10,
      fat_g: Math.round((Number(item.fat_g) || 0) * 10) / 10,
      is_ai_estimate: true,
      is_user_corrected: false,
    }));

    return {
      items,
      confidence: Number(parsed.confidence) || 0.5,
      description: String(parsed.description || ''),
    };
  } catch {
    throw new Error('Failed to parse AI response. The model returned an unexpected format.');
  }
}
