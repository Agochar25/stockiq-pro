import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hwuerlshpofhajrbjdus.supabase.co';
const supabaseKey = 'sb_publishable_KQYRzBKAHbiWzLLRB3xI_g_IEY1nzln';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    redirectTo: 'http://localhost:3000/verify-email'
  }
});