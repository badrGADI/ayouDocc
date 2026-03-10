import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pxtbttjqbokmnqrjabkg.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  const { data, error } = await supabase.from('articles').insert({
     archive_id: '1a61f686-4c74-4060-b136-14d8b0351aeb', // Existing archive test id
     title: 'Test FK article',
     pages: '1-10'
  });
  console.log("Article Data:", data);
  console.log("Article Error:", error);
}

main();
