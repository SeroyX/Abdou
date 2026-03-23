const SUPABASE_URL = 'https://rqsozuzdovhmnfyosllo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxc296dXpkb3ZobW5meW9zbGxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwODQ2MTEsImV4cCI6MjA4OTY2MDYxMX0.JYetpviyliPlj9J4s_ZeFn3AZ0B37j6gp0kNTqHWNgc';

async function run() {
    try {
        console.log("Checking users...");
        const res1 = await fetch(`${SUPABASE_URL}/rest/v1/users?select=*`, {
            headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
        });
        const users = await res1.json();
        console.log("Users:", JSON.stringify(users, null, 2));

        console.log("Checking products...");
        const res2 = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*`, {
            headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
        });
        const products = await res2.json();
        console.log("Products count:", products.length || products);

    } catch(e) { console.error(e); }
}

run();
