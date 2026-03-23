const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://rqsozuzdovhmnfyosllo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxc296dXpkb3ZobW5meW9zbGxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwODQ2MTEsImV4cCI6MjA4OTY2MDYxMX0.JYetpviyliPlj9J4s_ZeFn3AZ0B37j6gp0kNTqHWNgc';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function run() {
    console.log("Checking users table...");
    const { data: users, error: uErr } = await supabase.from('users').select('*');
    if (uErr) {
        console.error("Users table error:", uErr.message);
    } else {
        console.log("Users:", users);
    }
    
    console.log("Checking products table...");
    const { data: prods, error: pErr } = await supabase.from('products').select('*');
    if (pErr) console.error("Products table error:", pErr.message);
    else console.log("Products:", prods);
}

run();
