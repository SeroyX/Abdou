import { supabase } from './supabase-init.js';
import { addToCart } from './cart.js'; // Will define next

export async function fetchAllProducts(category = null) {
   let query = supabase.from('products').select('*').order('created_at', { ascending: false });
   if (category) query = query.eq('category', category);
   const { data, error } = await query;
   if (error) {
       console.error("Error fetching products:", error);
       return [];
   }
   return data;
}

export async function fetchProduct(id) {
   const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
   if (error) {
       console.error("Error fetching product:", error);
       return null;
   }
   return data;
}

// Global available action
window.handleAddToCart = async (productId) => {
    const btn = event.currentTarget || event.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Adding...';
    btn.disabled = true;

    try {
        await addToCart(productId, 1);
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
        btn.style.backgroundColor = 'var(--success-color)';
        btn.style.color = '#fff';
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.backgroundColor = '';
            btn.style.color = '';
            btn.disabled = false;
        }, 2000);
    } catch (e) {
        console.error(e);
        btn.innerHTML = 'Error';
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }, 2000);
    }
};

// UI Renderers
export function renderProductCards(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = '<p style="text-align:center; grid-column: 1/-1;">No products found in this category.</p>';
        return;
    }

    container.innerHTML = products.map(p => `
        <div class="glass-card product-card">
            <a href="product.html?id=${p.id}" style="text-decoration: none; color: inherit; display:flex; flex-direction:column; flex: 1;">
                <div class="product-img-wrapper" style="background: rgba(0,0,0,0.2);">
                    ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}">` : `<div style="display:flex; height:100%; align-items:center; justify-content:center; color: var(--text-secondary);"><i class="fa-solid fa-image fa-3x"></i></div>`}
                </div>
                <div class="product-info" style="flex: 1; display:flex; flex-direction:column;">
                    <span class="product-category">${p.category}</span>
                    <h3 class="product-title outfit">${p.name}</h3>
                    <div class="product-price" style="margin-top:auto;">$${parseFloat(p.price).toFixed(2)}</div>
                </div>
            </a>
            <button class="btn btn-outline" style="margin-top: 1.5rem; width: 100%;" onclick="window.handleAddToCart('${p.id}')">
                <i class="fa-solid fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `).join('');
}
