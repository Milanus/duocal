import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gnmogncveemtgljiikkm.supabase.co';
const supabaseKey = 'sb_publishable_vkQBzmMm3XzMXIYXt3n9pw_VG6VCMxL';

export const supabase = createClient(supabaseUrl, supabaseKey);