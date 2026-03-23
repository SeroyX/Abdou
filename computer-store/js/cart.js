import { supabase } from './supabase-init.js';
import { currentUser, checkSession } from './auth.js';

// Add to Cart Logic
export async function addToCart(productId, quantity = 1) {
    // Ensure session is fresh
    if (!currentUser) {
        await checkSession();
    }
    if (!currentUser) {
        alert("Please login first to add items to the cart.");
        window.location.href = 'login.html';
        throw new Error("Not logged in");
    }
    
    // Check if item already exists in cart limits
    const { data: existing, error: checkErr } = await supabase
        .from('cart')
        .select('*')
        .eq('user_id', currentUser.id)
        .eq('product_id', productId)
        .maybeSingle();
        
    if (checkErr && checkErr.code !== 'PGRST116') {
        throw checkErr;
    }
    
    if (existing) {
        // Update
        const { error: upErr } = await supabase
            .from('cart')
            .update({ quantity: existing.quantity + quantity })
            .eq('id', existing.id);
        if (upErr) throw upErr;
    } else {
        // Insert
        const { error: inErr } = await supabase
            .from('cart')
            .insert([{ user_id: currentUser.id, product_id: productId, quantity }]);
        if (inErr) throw inErr;
    }
    
    await updateCartBadge();
}

// Fetch user's cart containing product data
export async function fetchCartItems() {
    if (!currentUser) return [];
    
    // Supabase allows joins via referencing the foreign key
    const { data, error } = await supabase
        .from('cart')
        .select(`
            id,
            quantity,
            product_id,
            products ( id, name, price, image_url, category )
        `)
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });
        
    if (error) {
        console.error("Cart fetch error:", error);
        return [];
    }
    return data;
}

export async function updateCartQuantity(cartId, newQuantity) {
    if (newQuantity <= 0) {
        await removeCartItem(cartId);
        return;
    }
    const { error } = await supabase
        .from('cart')
        .update({ quantity: newQuantity })
        .eq('id', cartId);
    if (error) throw error;
    await updateCartBadge();
}

export async function removeCartItem(cartId) {
    const { error } = await supabase
        .from('cart')
        .delete()
        .eq('id', cartId);
    if (error) throw error;
    await updateCartBadge();
}

// Check on load so badge is updated globally
export async function updateCartBadge() {
    if(!currentUser) {
        // try fetching once
        await checkSession();
    }
    if (!currentUser) return;
    
    const { data, error } = await supabase
        .from('cart')
        .select('quantity')
        .eq('user_id', currentUser.id);
        
    if (error) return;
    
    const totalItems = data.reduce((acc, curr) => acc + curr.quantity, 0);
    window.updateCartBadgeCount(totalItems);
}

document.addEventListener('DOMContentLoaded', () => {
    // Auto-update badge when script loads
    setTimeout(updateCartBadge, 1000); 
});
