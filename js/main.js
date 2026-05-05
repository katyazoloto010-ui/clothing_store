const CART_KEY = 'earthwear_cart';

function loadCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount() {
    const cart = loadCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const el = document.getElementById('cart-count');
    if (el) el.textContent = count;
}

function formatPrice(num) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        maximumFractionDigits: 0
    }).format(num);
}

function addToCart(product, qty = 1) {
    const cart = loadCart();
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ ...product, qty });
    }
    saveCart(cart);
    updateCartCount();
    alert('Товар добавлен в корзину');
}

function initAddToCartButtons() {
    const buttons = document.querySelectorAll('[data-add-to-cart]');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = String(btn.dataset.id);
            const name = btn.dataset.name;
            const price = Number(btn.dataset.price || 0);

            let qty = 1;
            const qtyInputId = btn.dataset.qtyInput;
            if (qtyInputId) {
                const input = document.getElementById(qtyInputId);
                if (input && input.value) {
                    qty = Math.max(1, Number(input.value));
                }
            }

            addToCart({ id, name, price }, qty);
        });
    });
}

function initCatalogFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.product-card[data-category]');
    if (!buttons.length || !cards.length) return;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            cards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                card.style.display =
                    category === 'all' || category === cardCat ? '' : 'none';
            });
        });
    });
}

function renderCart() {
    const itemsContainer = document.getElementById('cart-items');
    const emptyBlock = document.getElementById('cart-empty');
    const cartContent = document.getElementById('cart-content');
    const totalEl = document.getElementById('cart-total-price');

    if (!itemsContainer || !emptyBlock || !cartContent || !totalEl) return;

    const cart = loadCart();

    if (cart.length === 0) {
        emptyBlock.style.display = '';
        cartContent.style.display = 'none';
        totalEl.textContent = '0 ₽';
        return;
    }

    emptyBlock.style.display = 'none';
    cartContent.style.display = '';

    itemsContainer.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const row = document.createElement('tr');

        const nameTd = document.createElement('td');
        nameTd.textContent = item.name;

        const priceTd = document.createElement('td');
        priceTd.textContent = formatPrice(item.price);

        const qtyTd = document.createElement('td');
        const qtyControls = document.createElement('div');
        qtyControls.className = 'cart-qty-controls';

        const decBtn = document.createElement('button');
        decBtn.textContent = '-';
        const qtySpan = document.createElement('span');
        qtySpan.textContent = item.qty;
        const incBtn = document.createElement('button');
        incBtn.textContent = '+';

        decBtn.addEventListener('click', () => {
            changeItemQty(item.id, item.qty - 1);
        });

        incBtn.addEventListener('click', () => {
            changeItemQty(item.id, item.qty + 1);
        });

        qtyControls.append(decBtn, qtySpan, incBtn);
        qtyTd.appendChild(qtyControls);

        const sumTd = document.createElement('td');
        const sum = item.price * item.qty;
        total += sum;
        sumTd.textContent = formatPrice(sum);

        const removeTd = document.createElement('td');
        const removeBtn = document.createElement('button');
        removeBtn.className = 'cart-remove-btn';
        removeBtn.textContent = 'Удалить';
        removeBtn.addEventListener('click', () => {
            removeItem(item.id);
        });
        removeTd.appendChild(removeBtn);

        row.append(nameTd, priceTd, qtyTd, sumTd, removeTd);
        itemsContainer.appendChild(row);
    });

    totalEl.textContent = formatPrice(total);
}

function changeItemQty(id, newQty) {
    let cart = loadCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;

    if (newQty <= 0) {
        cart = cart.filter(i => i.id !== id);
    } else {
        item.qty = newQty;
    }

    saveCart(cart);
    updateCartCount();
    renderCart();
}

function removeItem(id) {
    const cart = loadCart().filter(i => i.id !== id);
    saveCart(cart);
    updateCartCount();
    renderCart();
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    initAddToCartButtons();
    initCatalogFilters();
    renderCart(); // отработает только на странице корзины
});