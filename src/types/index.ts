// ─── User Profile ───
export interface UserProfile {
  id: string;
  full_name: string | null;
  daily_calorie_goal: number;
  daily_protein_goal: number;
  daily_carbs_goal: number;
  daily_fat_goal: number;
  created_at: string;
  updated_at: string;
}

// ─── Meal ───
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  user_id: string;
  meal_type: MealType;
  photo_url: string | null;
  logged_at: string;
  created_at: string;
  items: MealItem[];
}

// ─── Meal Item ───
export interface MealItem {
  id?: string;
  meal_id?: string;
  food_name: string;
  quantity: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  is_ai_estimate: boolean;
  is_user_corrected: boolean;
}

// ─── Daily Stats ───
export interface DailyStats {
  date: string;
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fat: number;
  meal_count: number;
  meals: Meal[];
}

// ─── Macro Goals ───
export interface MacroGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// ─── AI Analysis Response ───
export interface AIAnalysisResponse {
  items: MealItem[];
  confidence: number;
  raw_description: string;
}

// ─── Supabase Database Types ───
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: UserProfile;
        Insert: Omit<UserProfile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<UserProfile, 'id' | 'created_at'>>;
      };
      meals: {
        Row: Omit<Meal, 'items'>;
        Insert: Omit<Meal, 'id' | 'created_at' | 'items'>;
        Update: Partial<Omit<Meal, 'id' | 'user_id' | 'created_at' | 'items'>>;
      };
      meal_items: {
        Row: MealItem & { id: string; meal_id: string };
        Insert: Omit<MealItem, 'id'> & { meal_id?: string };
        Update: Partial<Omit<MealItem, 'id' | 'meal_id'>>;
      };
    };
  };
}
