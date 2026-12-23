import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 20
);

export const isDemoModeEnabled =
  !isSupabaseConfigured && (import.meta.env.VITE_ENABLE_DEMO_MODE ?? 'true') !== 'false';

let client: SupabaseClient | null = null;

if (isSupabaseConfigured && supabaseUrl && supabaseAnonKey) {
  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export const supabase = client;

export function getBackendStatusLabel(): {
  mode: 'supabase_live' | 'local_demo' | 'unconfigured';
  label: string;
  description: string;
} {
  if (isSupabaseConfigured) {
    return {
      mode: 'supabase_live',
      label: 'Supabase Connected',
      description: 'Live PostgreSQL database, Supabase Auth, and Row Level Security are configured.',
    };
  }
  if (isDemoModeEnabled) {
    return {
      mode: 'local_demo',
      label: 'Local Demo Mode (No Supabase Credentials)',
      description:
        'Previewing with clearly labelled sample data in your browser. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect live backend.',
    };
  }
  return {
    mode: 'unconfigured',
    label: 'Backend Not Configured',
    description: 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.',
  };
}
