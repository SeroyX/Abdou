// main.js - Core UI Utilities (Navbar blur, auth checks, etc.)

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Nav Toggle setup (if needed in HTML later)
  
  // Navbar blur on scroll
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.style.background = 'var(--surface-color)';
      navbar.style.boxShadow = 'var(--card-shadow)';
    } else {
      navbar.style.background = 'transparent';
      navbar.style.boxShadow = 'none';
    }
  });

  // Global Cart Badge UI update function (stub)
  window.updateCartBadgeCount = (count) => {
    const badge = document.getElementById('cart-badge');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  };
});
