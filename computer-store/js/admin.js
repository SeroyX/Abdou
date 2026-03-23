import { supabase } from './supabase-init.js';
import { requireAuth } from './auth.js';

let editMode = false;
let currentProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Ensure user is admin
    const isAuthorized = await requireAuth(['admin']);
    if (!isAuthorized) return; // auth.js will redirect

    // 2. Fetch initial products
    await loadProducts();

    // 3. Setup form submission
    const form = document.getElementById('product-form');
    form.addEventListener('submit', handleSaveProduct);
    
    // 4. Setup Cancel Edit button
    document.getElementById('cancel-edit-btn').addEventListener('click', resetForm);

    // 5. Image Preview Hook
    document.getElementById('image').addEventListener('change', (e) => {
        const file = e.target.files[0];
        const preview = document.getElementById('image-preview');
        if (file) {
            preview.src = URL.createObjectURL(file);
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
    });
});

async function loadProducts() {
    const tableBody = document.getElementById('product-table-body');
    const { data: products, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching products", error);
        tableBody.innerHTML = `<tr><td colspan="5" style="color: var(--danger-color)">Error loading products</td></tr>`;
        return;
    }

    currentProducts = products;
    
    if (products.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center;">No products available. Add one!</td></tr>`;
        return;
    }

    tableBody.innerHTML = products.map(p => `
        <tr>
            <td><img src="${p.image_url || 'https://via.placeholder.com/50'}" class="product-thumb" alt="${p.name}"></td>
            <td style="font-weight: 500;">${p.name}</td>
            <td><span style="font-size: 0.8rem; padding: 4px 8px; background: rgba(0, 240, 255, 0.1); color: var(--accent-color); border-radius: 4px;">${p.category}</span></td>
            <td style="font-weight: 600;">$${parseFloat(p.price).toFixed(2)}</td>
            <td>
                <button class="action-btn edit" onclick="window.editProduct('${p.id}')"><i class="fa-solid fa-pen"></i></button>
                <button class="action-btn delete" onclick="window.deleteProduct('${p.id}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}


async function uploadImage(fileField) {
    if (!fileField.files || fileField.files.length === 0) return null;
    
    const file = fileField.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${fileName}`; // Base in "products" bucket

    const { data, error } = await supabase.storage
        .from('products')
        .upload(filePath, file);

    if (error) {
        console.error("Upload error", error);
        alert('Failed to upload image. Make sure your storage bucket "products" exists and is public.');
        return null;
    }

    const { data: publicData } = supabase.storage.from('products').getPublicUrl(filePath);
    return publicData.publicUrl;
}

async function handleSaveProduct(e) {
    e.preventDefault();
    const btn = document.getElementById('save-btn');
    btn.disabled = true;
    btn.textContent = 'Saving...';

    const id = document.getElementById('product-id').value;
    const name = document.getElementById('name').value;
    const category = document.getElementById('category').value;
    const price = document.getElementById('price').value;
    const description = document.getElementById('description').value;

    try {
        let imageUrl = null;
        const fileInput = document.getElementById('image');
        
        // 1. Upload new image if selected
        if (fileInput.files.length > 0) {
            imageUrl = await uploadImage(fileInput);
        }

        if (editMode && id) {
            // Update
            const updates = { name, category, price, description };
            if (imageUrl) updates.image_url = imageUrl;
            
            const { error } = await supabase.from('products').update(updates).eq('id', id);
            if (error) throw error;
            alert('Product updated successfully!');
        } else {
            // Insert
            const product = { name, category, price, description };
            // Note: If no image is selected, pass generic placeholder or just leave it blank depending on schema constraint
            product.image_url = imageUrl;
            
            const { error } = await supabase.from('products').insert([product]);
            if (error) throw error;
            alert('Product added successfully!');
        }

        resetForm();
        await loadProducts();
    } catch (err) {
        console.error(err);
        alert('An error occurred while saving the product.');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Save Product';
    }
}

window.editProduct = (id) => {
    const product = currentProducts.find(p => p.id === id);
    if (!product) return;

    editMode = true;
    document.getElementById('form-title').textContent = 'Edit Product';
    document.getElementById('save-btn').textContent = 'Update Product';
    document.getElementById('cancel-edit-btn').style.display = 'block';

    document.getElementById('product-id').value = product.id;
    document.getElementById('name').value = product.name;
    document.getElementById('category').value = product.category;
    document.getElementById('price').value = product.price;
    document.getElementById('description').value = product.description || '';
    
    const preview = document.getElementById('image-preview');
    if (product.image_url) {
        preview.src = product.image_url;
        preview.style.display = 'block';
    } else {
        preview.style.display = 'none';
        preview.src = '';
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.deleteProduct = async (id) => {
    if (!confirm('Are you certain you want to delete this product?')) return;
    
    try {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        await loadProducts();
    } catch (err) {
        console.error(err);
        alert('Failed to delete product.');
    }
}

function resetForm() {
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';
    const preview = document.getElementById('image-preview');
    preview.style.display = 'none';
    preview.src = '';
    
    editMode = false;
    document.getElementById('form-title').textContent = 'Add New Product';
    document.getElementById('save-btn').textContent = 'Save Product';
    document.getElementById('cancel-edit-btn').style.display = 'none';
}
