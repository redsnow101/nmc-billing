import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY

// Check if variables are set and not default placeholders
export const isConfigured =
    supabaseUrl &&
    supabaseUrl !== 'your_supabase_url_here' &&
    supabaseAnonKey &&
    supabaseAnonKey !== 'your_supabase_anon_key_here' &&
    supabaseAnonKey !== 'your_supabase_publishable_key_here';

// Use a valid-format dummy URL to prevent createClient from throwing, if config is missing.
const validUrl = isConfigured ? supabaseUrl : 'https://placeholder.supabase.co';
const validKey = isConfigured ? supabaseAnonKey : 'placeholder';

export const supabase = createClient(validUrl, validKey)
