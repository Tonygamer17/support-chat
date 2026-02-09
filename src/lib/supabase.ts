import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types';

console.log("SUPABASE URL =>", import.meta.env.VITE_SUPABASE_URL);
console.log("SUPABASE ANON =>", (import.meta.env.VITE_SUPABASE_ANON_KEY || "").slice(0, 15) + "...");

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables:');
  console.error('VITE_SUPABASE_URL:', supabaseUrl);
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'SET' : 'MISSING');
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 2,
    },
  },
});