import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pxtbttjqbokmnqrjabkg.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  const { data, error } = await supabase.from('archives').insert({
    volume: 'Test',
    issue: 'Test',
    year: '2026'
  }).select().single();
  
  console.log("Archive Data inserted:", data);
  console.log("Archive Error:", error);
}

main();
