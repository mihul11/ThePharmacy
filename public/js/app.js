/* ═══════════════════════════════════════════════════════════════
   ThePharmacy — Client-Side JavaScript
   ═══════════════════════════════════════════════════════════════ */

// ── Mobile Nav Toggle ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Close nav when clicking a link
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }
});

// ── Toast Notifications ───────────────────────────────────────
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${message}`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'toastOut 0.4s ease forwards';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ── Add to Cart ───────────────────────────────────────────────
async function addToCart(medicineId) {
    try {
        const btn = document.querySelector(`button[data-id="${medicineId}"]`);
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Adding...';
        }

        const res = await fetch('/cart/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ medicineId, quantity: 1 })
        });

        const data = await res.json();

        if (data.success) {
            showToast(data.message, 'success');
            updateCartBadge(data.cartCount);
            if (btn) {
                btn.textContent = '✓ Added';
                setTimeout(() => {
                    btn.textContent = 'Add to Cart';
                    btn.disabled = false;
                }, 1500);
            }
        } else {
            showToast(data.message || 'Failed to add', 'error');
            if (btn) {
                btn.textContent = 'Add to Cart';
                btn.disabled = false;
            }
        }
    } catch (err) {
        showToast('Something went wrong', 'error');
        const btn = document.querySelector(`button[data-id="${medicineId}"]`);
        if (btn) {
            btn.textContent = 'Add to Cart';
            btn.disabled = false;
        }
    }
}

// ── Update Cart Badge ─────────────────────────────────────────
function updateCartBadge(count) {
    let badge = document.getElementById('cartBadge');
    const cartLink = document.querySelector('.cart-link');

    if (count > 0) {
        if (!badge && cartLink) {
            badge = document.createElement('span');
            badge.className = 'cart-badge';
            badge.id = 'cartBadge';
            cartLink.appendChild(badge);
        }
        if (badge) badge.textContent = count;
    } else {
        if (badge) badge.remove();
    }
}

// ── Update Quantity (Cart Page) ───────────────────────────────
async function updateQty(medicineId, newQty) {
    if (newQty < 1) {
        removeFromCart(medicineId);
        return;
    }

    try {
        const res = await fetch('/cart/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ medicineId, quantity: newQty })
        });

        const data = await res.json();
        if (data.success) {
            // Reload to update totals
            window.location.reload();
        }
    } catch (err) {
        showToast('Failed to update quantity', 'error');
    }
}

// ── Remove from Cart ──────────────────────────────────────────
async function removeFromCart(medicineId) {
    try {
        const res = await fetch('/cart/remove', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ medicineId })
        });

        const data = await res.json();
        if (data.success) {
            // Animate removal
            const item = document.querySelector(`.cart-item[data-id="${medicineId}"]`);
            if (item) {
                item.style.transition = 'all 0.3s ease';
                item.style.opacity = '0';
                item.style.transform = 'translateX(50px)';
                setTimeout(() => window.location.reload(), 300);
            } else {
                window.location.reload();
            }
        }
    } catch (err) {
        showToast('Failed to remove item', 'error');
    }
}

// ── Live Search (Debounced) ───────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    let debounceTimer;

    searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
            const query = searchInput.value.trim();

            try {
                const res = await fetch(`/api/medicines?search=${encodeURIComponent(query)}`);
                const medicines = await res.json();
                renderMedicines(medicines);

                const resultCount = document.getElementById('resultCount');
                if (resultCount) resultCount.textContent = medicines.length;
            } catch (err) {
                console.error('Search error:', err);
            }
        }, 300);
    });
});

// ── Render Medicines (for AJAX search) ────────────────────────
function renderMedicines(medicines) {
    const grid = document.getElementById('medicinesGrid');
    if (!grid) return;

    if (medicines.length === 0) {
        grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">💊</div>
        <h3>No medicines found</h3>
        <p>Try adjusting your search or browse all available medicines.</p>
        <a href="/" class="btn btn-primary">Browse All</a>
      </div>
    `;
        return;
    }

    grid.innerHTML = medicines.map(med => `
    <div class="medicine-card" data-id="${med._id}">
      <div class="card-image">
        ${med.imageUrl
            ? `<img src="${med.imageUrl}" alt="${med.name}" loading="lazy">`
            : `<div class="card-image-placeholder"><span>💊</span></div>`
        }
        ${med.stock <= 0
            ? '<span class="badge badge-danger">Out of Stock</span>'
            : med.stock <= 5
                ? '<span class="badge badge-warning">Low Stock</span>'
                : '<span class="badge badge-success">In Stock</span>'
        }
      </div>
      <div class="card-body">
        <span class="card-category">${med.category || 'General'}</span>
        <h3 class="card-title">${med.name}</h3>
        ${med.description ? `<p class="card-desc">${med.description}</p>` : ''}
        <div class="card-footer">
          <span class="card-price">₹${parseFloat(med.price).toFixed(2)}</span>
          ${med.stock > 0
            ? `<button class="btn btn-primary btn-add-cart" data-id="${med._id}" onclick="addToCart('${med._id}')">Add to Cart</button>`
            : '<button class="btn btn-disabled" disabled>Unavailable</button>'
        }
        </div>
      </div>
    </div>
  `).join('');
}

// ── Navbar Scroll Effect ──────────────────────────────────────
window.addEventListener('scroll', () => {
    const nav = document.getElementById('mainNav');
    if (nav) {
        if (window.scrollY > 10) {
            nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
        } else {
            nav.style.boxShadow = 'var(--shadow-sm)';
        }
    }
});
