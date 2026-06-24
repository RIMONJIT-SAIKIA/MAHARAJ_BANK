import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://pkdswsenatkvhitqzfxg.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_4y6A9OWlR5_EjKc9AjL9kw_VUmhC90x";

export const supabase = createClient(supabaseUrl, supabaseKey);