// ===========================
// Navigation & Menu Toggle
// ===========================

document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    // Toggle mobile menu
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
        });

        // Close menu when clicking on nav links
        const navItems = document.querySelectorAll('.nav-links a');
        navItems.forEach(link => {
            link.addEventListener('click', function() {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInsideNav = navLinks.contains(event.target);
            const isClickOnHamburger = hamburger.contains(event.target);
            
            if (!isClickInsideNav && !isClickOnHamburger && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    }

    // Set active link based on current page
    updateActiveLink();

    // Add scroll listener to update navbar on scroll
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        lastScrollTop = window.scrollY;
    }, false);
});

function updateActiveLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'Index.html';
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href').split('/').pop();
        if (href === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ===========================
// Smooth Scroll for CTA
// ===========================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ===========================
// Scroll Animation for Elements
// ===========================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.feature-card, .experience-text').forEach(el => {
    observer.observe(el);
});

// ===========================
// Form Validation (for contact page)
// ===========================

function validateContactForm(formElement) {
    const inputs = formElement.querySelectorAll('input[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('error');
            isValid = false;
        } else {
            input.classList.remove('error');
        }
    });

    const email = formElement.querySelector('input[type="email"]');
    if (email && !isValidEmail(email.value)) {
        email.classList.add('error');
        isValid = false;
    }

    return isValid;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ===========================
// Touch events for mobile
// ===========================

let touchStartX = 0;
let touchEndX = 0;

function handleGesture() {
    if (touchEndX < touchStartX - 50) {
        // Swiped left
    }
    if (touchEndX > touchStartX + 50) {
        // Swiped right
    }
}

document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
}, false);

document.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    handleGesture();
}, false);

// ===========================
// Responsive Image Loading
// ===========================

if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

// ===========================
// Page Load Analytics (optional)
// ===========================

window.addEventListener('load', function() {
    console.log('Restaurant website loaded successfully');
});

// Slideshow functionality for Featured Section background
let currentSlide = 0;
const allSlides = [
    'images/6.jpg',
    'images/7.jpg',
    'images/8.jpg',
    'images/9.jpg'
];

// Get slides based on screen size - exclude 6.jpg for smartphones and tablets
function getSlidesForScreen() {
    const screenWidth = window.innerWidth || document.documentElement.clientWidth;
    // For smartphones and tablets (screens <= 1024px), exclude images/6.jpg
    if (screenWidth <= 1024) {
        return allSlides.filter(slide => slide !== 'images/6.jpg');
    }
    // For desktop screens, include all slides
    return allSlides;
}

function initSlideshow() {
    const featuredSection = document.getElementById('featuredSection');
    if (!featuredSection) return;
    
    // Adjust image paths based on current page location
    const basePath = window.location.pathname.includes('/en/') ? '../' : '';
    const slides = getSlidesForScreen();
    const adjustedSlides = slides.map(slide => basePath + slide);
    
    // Set initial background
    updateSlideBackground(featuredSection, adjustedSlides);
    
    // Start automatic slideshow
    setInterval(() => nextSlide(featuredSection, adjustedSlides), 4000); // Change slide every 4 seconds
}

function updateSlideBackground(section, slideArray) {
    if (section) {
        section.style.backgroundImage = `url('${slideArray[currentSlide]}')`;
    }
}

function nextSlide(section, slideArray) {
    currentSlide = (currentSlide + 1) % slideArray.length;
    updateSlideBackground(section, slideArray);
}

function prevSlide(section, slideArray) {
    currentSlide = (currentSlide - 1 + slideArray.length) % slideArray.length;
    updateSlideBackground(section, slideArray);
}

// Initialize slideshow when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initSlideshow();
});
