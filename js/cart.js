// Shopping Cart Functionality
class ShoppingCart {
    constructor() {
        this.items = [];
        this.isOpen = false;
        this.currentLanguage = 'km'; // Default to Khmer
        this.init();
    }

    init() {
        this.detectLanguage();
        this.createCartElements();
        this.bindEvents();
        this.loadCartFromStorage();
    }

    detectLanguage() {
        // Detect current page language
        const currentPath = window.location.pathname;
        if (currentPath.includes('/en/')) {
            this.currentLanguage = 'en';
        } else {
            this.currentLanguage = 'km';
        }
    }

    getText(key) {
        const translations = {
            km: {
                yourCart: 'កន្ត្រករបស់អ្នក',
                emptyCart: 'កន្ត្រករបស់អ្នកទទេ',
                total: 'សរុប:',
                checkoutNow: 'កក់ឥឡូវនេះ', // Changed to "Book Now"
                clearCart: 'សម្អាតកន្ត្រក',
                added: 'បានបន្ថែម!',
                addToCart: 'បន្ថែមទៅកន្ត្រក',
                confirmClear: 'តើអ្នកប្រាកដជាចង់សម្អាតកន្ត្រករបស់អ្នកឬ?',
                emptyCartAlert: 'សូមបន្ថែមមុខម្ហូបនៅក្នុងកន្ត្រករបស់អ្នកជាមុនសិន!',
                orderThanks: 'សូមអរគុណសម្រាប់ការកក់របស់អ្នក!',
                willContact: 'យើងនឹងទាក់ទងមកអ្នកវិញឆាប់ៗនេះ!'
            },
            en: {
                yourCart: 'Your Cart',
                emptyCart: 'Your cart is empty',
                total: 'Total:',
                checkoutNow: 'Book Now', // Changed from "Checkout Now"
                clearCart: 'Clear Cart',
                added: 'Added!',
                addToCart: 'Add to Cart',
                confirmClear: 'Are you sure you want to clear your cart?',
                emptyCartAlert: 'Please add items to your cart first!',
                orderThanks: 'Thank you for your order!',
                willContact: 'We will contact you soon!'
            }
        };
        
        return translations[this.currentLanguage][key] || translations['en'][key];
    }

    createCartElements() {
        // Create cart container
        this.container = document.createElement('div');
        this.container.className = 'cart-container';
        this.container.innerHTML = `
            <button class="cart-toggle" aria-label="Open cart">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
                <span class="cart-count">0</span>
            </button>
            <div class="cart-window">
                <div class="cart-header">
                    <h3>${this.getText('yourCart')}</h3>
                    <button class="cart-close" aria-label="Close cart">&times;</button>
                </div>
                <div class="cart-items" id="cartItems">
                    <div class="empty-cart-message">${this.getText('emptyCart')}</div>
                </div>
                <div class="cart-footer">
                    <div class="cart-total">
                        <span>${this.getText('total')}</span>
                        <span class="total-amount">$0.00</span>
                    </div>
                    <button class="checkout-btn">${this.getText('checkoutNow')}</button>
                    <button class="clear-cart-btn">${this.getText('clearCart')}</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.container);
    }

    bindEvents() {
        const toggleBtn = this.container.querySelector('.cart-toggle');
        const closeBtn = this.container.querySelector('.cart-close');
        const clearCartBtn = this.container.querySelector('.clear-cart-btn');
        const checkoutBtn = this.container.querySelector('.checkout-btn');

        // Toggle cart
        toggleBtn.addEventListener('click', () => this.toggleCart());
        closeBtn.addEventListener('click', () => this.closeCart());

        // Clear cart
        clearCartBtn.addEventListener('click', () => {
            if (confirm(this.getText('confirmClear'))) {
                this.clearCart();
            }
        });

        // Checkout
        checkoutBtn.addEventListener('click', () => this.checkout());

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!this.container.contains(e.target) && this.isOpen) {
                this.closeCart();
            }
        });

        // Add to cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart-btn')) {
                e.preventDefault();
                const productCard = e.target.closest('.product-card');
                if (productCard) {
                    this.addToCartFromButton(productCard, e.target);
                }
            }
        });
    }

    addToCartFromButton(productCard, button) {
        const name = productCard.querySelector('.product-name').textContent;
        const priceText = productCard.querySelector('.product-price').textContent;
        const price = parseFloat(priceText.replace('$', ''));
        const imageSrc = productCard.querySelector('.product-image img').src;

        this.addItem({ name, price, imageSrc });
        
        // Visual feedback
        button.textContent = this.getText('added');
        button.classList.add('added');
        setTimeout(() => {
            button.textContent = this.getText('addToCart');
            button.classList.remove('added');
        }, 1500);
    }

    addItem(item) {
        const existingItem = this.items.find(i => i.name === item.name);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                ...item,
                quantity: 1
            });
        }

        this.saveToStorage();
        this.updateCartUI();
        this.openCart();
    }

    removeItem(index) {
        this.items.splice(index, 1);
        this.saveToStorage();
        this.updateCartUI();
    }

    updateQuantity(index, change) {
        const item = this.items[index];
        item.quantity += change;

        if (item.quantity <= 0) {
            this.removeItem(index);
        } else {
            this.saveToStorage();
            this.updateCartUI();
        }
    }

    clearCart() {
        this.items = [];
        this.saveToStorage();
        this.updateCartUI();
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getTotalCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    updateCartUI() {
        const cartItemsContainer = this.container.querySelector('#cartItems');
        const cartCount = this.container.querySelector('.cart-count');
        const totalAmount = this.container.querySelector('.total-amount');

        // Update cart count
        const totalCount = this.getTotalCount();
        cartCount.textContent = totalCount;
        cartCount.style.display = totalCount > 0 ? 'flex' : 'none';

        // Update total amount
        totalAmount.textContent = `$${this.getTotal().toFixed(2)}`;

        // Update items display
        if (this.items.length === 0) {
            cartItemsContainer.innerHTML = `<div class="empty-cart-message">${this.getText('emptyCart')}</div>`;
        } else {
            cartItemsContainer.innerHTML = this.items.map((item, index) => `
                <div class="cart-item">
                    <img src="${item.imageSrc}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <h4 class="cart-item-name">${item.name}</h4>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-controls">
                            <button class="quantity-btn decrease" data-index="${index}">-</button>
                            <span class="quantity-display">${item.quantity}</span>
                            <button class="quantity-btn increase" data-index="${index}">+</button>
                        </div>
                    </div>
                    <button class="remove-item-btn" data-index="${index}">&times;</button>
                </div>
            `).join('');

            // Bind quantity buttons
            cartItemsContainer.querySelectorAll('.quantity-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation(); // Prevent cart from closing
                    const index = parseInt(e.target.dataset.index);
                    const change = e.target.classList.contains('increase') ? 1 : -1;
                    this.updateQuantity(index, change);
                });
            });

            // Bind remove buttons
            cartItemsContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation(); // Prevent cart from closing
                    const index = parseInt(e.target.dataset.index);
                    this.removeItem(index);
                });
            });
        }
    }

    toggleCart() {
        this.isOpen = !this.isOpen;
        const window = this.container.querySelector('.cart-window');
        
        if (this.isOpen) {
            window.classList.add('active');
        } else {
            window.classList.remove('active');
        }
    }

    openCart() {
        if (!this.isOpen) {
            this.toggleCart();
        }
    }

    closeCart() {
        if (this.isOpen) {
            this.toggleCart();
        }
    }

    checkout() {
        if (this.items.length === 0) {
            alert(this.getText('emptyCartAlert'));
            return;
        }

        // Determine the correct path based on current location
        const currentPath = window.location.pathname;
        let reservationPath;
        
        if (currentPath.includes('/en/')) {
            // English version
            reservationPath = 'contact.html#reservation-section';
        } else if (currentPath.includes('/pages/')) {
            // Already in pages folder
            reservationPath = 'contact.html#reservation-section';
        } else {
            // Root level (Khmer)
            reservationPath = 'pages/contact.html#reservation-section';
        }
        
        // Set navigation flag to preserve cart items during redirect
        sessionStorage.setItem('isNavigation', 'true');
        
        // Redirect to contact page reservation section
        window.location.href = reservationPath;
    }

    saveToStorage() {
        // Save to sessionStorage for navigation persistence
        sessionStorage.setItem('cart', JSON.stringify(this.items));
    }

    loadCartFromStorage() {
        // Load cart from sessionStorage to preserve during navigation
        const savedCart = sessionStorage.getItem('cart');
        if (savedCart) {
            this.items = JSON.parse(savedCart);
        } else {
            // First visit or cleared - start fresh
            this.items = [];
        }
        this.updateCartUI();
    }
}

// Track navigation to distinguish between page refresh and link navigation
// Detect link clicks for navigation
document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && link.href && link.getAttribute('target') !== '_blank') {
        // Mark as navigation before the page loads
        sessionStorage.setItem('isNavigation', 'true');
    }
});

// CRITICAL: Check navigation status BEFORE DOMContentLoaded fires
// This must run before ShoppingCart initializes
const wasNavigation = sessionStorage.getItem('isNavigation');
if (wasNavigation) {
    // This was navigation - clear the flag so next reload will reset cart
    sessionStorage.removeItem('isNavigation');
} else {
    // This is a refresh/reload - clear cart immediately before anything loads
    sessionStorage.removeItem('cart');
}

// Initialize cart when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ShoppingCart();
});
