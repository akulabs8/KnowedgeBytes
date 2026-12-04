import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// 1. Read from Environment Variables
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Safety Check: Crash nicely if keys are missing
if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Supabase Keys are missing! Check your .env file or eas.json.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);