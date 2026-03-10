import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pxtbttjqbokmnqrjabkg.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  const { data: arch, error: arcErr } = await supabase.from('archives').insert({
          volume: 'Test Volume ' + Date.now(),
          issue: 'Test Issue',
          year: '2026'
        }).select().single();
        
  console.log("Archive insert result:", arch?.id);
  
  if (arch?.id) {
    const { data: art, error: artErr } = await supabase.from('articles').insert({
            archive_id: arch.id,
            title: 'Test Title ' + Date.now(),
            pages: '10',
            doi: 'test',
            pdf_url: 'http',
            authors: [{ name: 'Test' }]
          }).select();
    
    console.log("Article insert result:", art);
    console.log("Article insert error:", artErr);
  }
}

main();
