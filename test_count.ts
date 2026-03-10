import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pxtbttjqbokmnqrjabkg.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  const { count, error } = await supabase.from('archives').select('*', { count: 'exact', head: true });
  console.log("Archives count:", count);
  console.log("Error:", error);
}

main();
