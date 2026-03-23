// supabase-init.js
// We use ES Modules to import the Supabase JS client natively in the browser.

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

// =======================================================================
// IMPORTANT: Replace these with your actual Supabase credentials!
// You can find them in your Supabase Project Settings -> API
// =======================================================================
const SUPABASE_URL = 'https://rqsozuzdovhmnfyosllo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxc296dXpkb3ZobW5meW9zbGxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwODQ2MTEsImV4cCI6MjA4OTY2MDYxMX0.JYetpviyliPlj9J4s_ZeFn3AZ0B37j6gp0kNTqHWNgc';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
