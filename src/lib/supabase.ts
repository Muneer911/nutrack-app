import { createClient } from '@supabase/supabase-js';
import type { Database, MealItem } from '@/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Browser client (for use in client components)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Get current user session
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
}

// Auth: Sign Up
export async function signUpUser(email: string, password: string, fullName: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) throw error;
  return data;
}

// Auth: Sign In
export async function signInUser(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

// Auth: Sign Out
export async function signOutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// Helper: get the current user's profile
export async function getUserProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return data;
}

// Helper: upsert profile goals
export async function upsertProfile(profile: Partial<Database['public']['Tables']['profiles']['Insert']>) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ ...profile, id: user.id })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Helper: save a meal with items
export async function saveMeal(
  mealType: string,
  items: MealItem[],
  photoUrl?: string
) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');

  // Insert meal
  const { data: meal, error: mealError } = await supabase
    .from('meals')
    .insert({
      user_id: user.id,
      meal_type: mealType,
      photo_url: photoUrl || null,
      logged_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (mealError) throw mealError;

  // Insert meal items
  const itemsWithMealId = items.map(item => ({
    food_name: item.food_name,
    quantity: item.quantity,
    calories: item.calories,
    protein_g: item.protein_g,
    carbs_g: item.carbs_g,
    fat_g: item.fat_g,
    is_ai_estimate: item.is_ai_estimate ?? true,
    is_user_corrected: item.is_user_corrected ?? false,
    meal_id: meal.id,
  }));

  const { error: itemsError } = await supabase
    .from('meal_items')
    .insert(itemsWithMealId);

  if (itemsError) throw itemsError;

  return meal;
}

// Helper: get meals for a specific date
export async function getMealsForDate(date: string) {
  const user = await getCurrentUser();
  if (!user) return [];

  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data: meals, error } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', user.id)
    .gte('logged_at', startOfDay.toISOString())
    .lte('logged_at', endOfDay.toISOString())
    .order('logged_at', { ascending: false });

  if (error) throw error;
  if (!meals) return [];

  // Fetch items for each meal
  const mealsWithItems = await Promise.all(
    meals.map(async (meal) => {
      const { data: items } = await supabase
        .from('meal_items')
        .select('*')
        .eq('meal_id', meal.id);

      return { ...meal, items: items || [] };
    })
  );

  return mealsWithItems;
}

// Helper: get meals for a date range (for weekly view)
export async function getMealsForRange(startDate: string, endDate: string) {
  const user = await getCurrentUser();
  if (!user) return [];

  const { data: meals, error } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', user.id)
    .gte('logged_at', startDate)
    .lte('logged_at', endDate)
    .order('logged_at', { ascending: false });

  if (error) throw error;
  if (!meals) return [];

  const mealsWithItems = await Promise.all(
    meals.map(async (meal) => {
      const { data: items } = await supabase
        .from('meal_items')
        .select('*')
        .eq('meal_id', meal.id);

      return { ...meal, items: items || [] };
    })
  );

  return mealsWithItems;
}

// Helper: delete a meal
export async function deleteMeal(mealId: string) {
  const { error } = await supabase
    .from('meals')
    .delete()
    .eq('id', mealId);

  if (error) throw error;
}
