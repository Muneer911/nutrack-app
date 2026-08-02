import { NextRequest, NextResponse } from 'next/server';

// This route handles meal CRUD operations via Supabase
// For now, it provides a passthrough — primary storage is in localStorage
// When Supabase is configured, this will save to the database

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { meal_type, items } = body;

    if (!meal_type || !items || !Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Missing meal_type or items' },
        { status: 400 }
      );
    }

    // TODO: When Supabase is configured, save to database here
    // For now, return success since localStorage handles storage
    // 
    // import { saveMeal } from '@/lib/supabase';
    // const meal = await saveMeal(meal_type, items);

    return NextResponse.json({ 
      success: true, 
      message: 'Meal saved locally. Configure Supabase for cloud sync.' 
    });
  } catch (error) {
    console.error('Save meal error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save meal' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json(
        { error: 'Missing date parameter' },
        { status: 400 }
      );
    }

    // TODO: When Supabase is configured, fetch from database
    // import { getMealsForDate } from '@/lib/supabase';
    // const meals = await getMealsForDate(date);

    return NextResponse.json({ 
      meals: [], 
      message: 'Configure Supabase for cloud-stored meals. Currently using localStorage.' 
    });
  } catch (error) {
    console.error('Get meals error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get meals' },
      { status: 500 }
    );
  }
}
