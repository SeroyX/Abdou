import { supabase } from './supabase-init.js';

// Global Auth State
export let currentUser = null;
export let currentUserRole = null;

export async function checkSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (session) {
        currentUser = session.user;
        await fetchUserRole(currentUser.id);
    } else {
        currentUser = null;
        currentUserRole = null;
    }
    updateNavUI();
    return currentUser;
}

export async function fetchUserRole(userId) {
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', userId)
        .single();
    if (data) currentUserRole = data.role;
}

function updateNavUI() {
    // Wait for DOM to load if called early
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updateNavUIInner);
    } else {
        updateNavUIInner();
    }
}

function updateNavUIInner() {
    const userBtn = document.getElementById('nav-user-btn');
    if (!userBtn) return;
    
    if (currentUser) {
        // Logged in
        userBtn.innerHTML = `
            <div style="position: relative; display: inline-block;" id="user-menu-wrapper">
                <i class="fa-solid fa-user-check" style="color: var(--accent-color);"></i>
                <div id="user-dropdown" class="glass-card hidden" style="position: absolute; top: 100%; right: 0; padding: 1rem; min-width: 150px; border-radius: 12px; margin-top: 10px; z-index: 1001;">
                    <p style="font-size: 0.9rem; font-weight: bold; margin-bottom: 10px;">Hi, ${currentUserRole === 'admin' ? 'Admin' : 'User'}</p>
                    ${currentUserRole === 'admin' ? '<a href="admin.html" style="display: block; margin-bottom: 8px; font-size: 0.9rem;">Dashboard</a>' : ''}
                    <button id="logout-btn" style="background: none; border: none; color: var(--danger-color); cursor: pointer; font-family: inherit; font-size: 0.9rem; width: 100%; text-align: left;"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
                </div>
            </div>
        `;

        const wrapper = document.getElementById('user-menu-wrapper');
        const dropdown = document.getElementById('user-dropdown');
        const logoutBtn = document.getElementById('logout-btn');

        wrapper.addEventListener('click', (e) => {
            if(e.target === logoutBtn || logoutBtn.contains(e.target)) return;
            dropdown.classList.toggle('hidden');
        });

        logoutBtn.addEventListener('click', async () => {
            await logout();
        });

    } else {
        // Not logged in
        userBtn.innerHTML = '<i class="fa-regular fa-user"></i>';
        userBtn.href = 'login.html';
    }
}

export async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email, password
    });
    if (error) throw error;
    
    currentUser = data.user;
    await fetchUserRole(currentUser.id);
    updateNavUI();
    return { user: currentUser, role: currentUserRole };
}

export async function signup(name, email, password, role) {
    // 1. Create Auth User
    const { data, error } = await supabase.auth.signUp({
        email, password
    });
    if (error) throw error;
    
    if (data.user) {
        // 2. Insert into our public.users table
        const { error: dbError } = await supabase.from('users').insert([
            { id: data.user.id, name, email, role }
        ]);
        if (dbError) throw dbError;
    }
    return data.user;
}

export async function logout() {
    await supabase.auth.signOut();
    currentUser = null;
    currentUserRole = null;
    window.location.href = 'index.html';
}

export async function requireAuth(allowedRoles = null) {
    await checkSession();
    if (!currentUser) {
        window.location.href = 'login.html';
        return false;
    }
    if (allowedRoles && !allowedRoles.includes(currentUserRole)) {
        alert('Unauthorized access.');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Auto-check on load
checkSession();
