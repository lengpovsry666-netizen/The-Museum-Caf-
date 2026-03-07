// ===========================
// Dropdown Language Switching Functionality
// ===========================

// Language switching function
function switchLanguage(lang) {
    console.log('Switching to language:', lang);
    
    // Prevent default behavior for same language
    if ((lang === 'kh' && window.location.pathname.includes('/en/')) || 
        (lang === 'en' && !window.location.pathname.includes('/en/'))) {
        return false;
    }
    
    // Store language preference
    localStorage.setItem('preferredLanguage', lang);
    
    // Update active states in dropdown
    updateDropdownActiveStates(lang);
    
    return false;
}

// Update dropdown active states
function updateDropdownActiveStates(currentLang) {
    const dropdownLinks = document.querySelectorAll('.dropdown-content a');
    
    dropdownLinks.forEach(link => {
        if (link.getAttribute('onclick')) {
            const langParam = link.getAttribute('onclick').match(/'([^']+)'/);
            if (langParam && langParam[1] === currentLang) {
                link.classList.add('active-lang');
            } else {
                link.classList.remove('active-lang');
            }
        }
    });
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const dropdowns = document.querySelectorAll('.dropdown');
    
    dropdowns.forEach(dropdown => {
        if (!dropdown.contains(event.target)) {
            const dropdownContent = dropdown.querySelector('.dropdown-content');
            if (dropdownContent) {
                dropdownContent.style.display = 'none';
            }
        }
    });
});

// Initialize dropdown functionality
function initDropdownLanguage() {
    console.log('Initializing dropdown language switch');
    
    // Get saved language preference
    const savedLang = localStorage.getItem('preferredLanguage') || 
                     (window.location.pathname.includes('/en/') ? 'en' : 'kh');
    
    console.log('Current language preference:', savedLang);
    
    // Update dropdown states
    updateDropdownActiveStates(savedLang);
    
    // Add click handlers for dropdown buttons
    const dropbtns = document.querySelectorAll('.dropbtn');
    dropbtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const dropdownContent = this.nextElementSibling;
            if (dropdownContent) {
                const isVisible = dropdownContent.style.display === 'block';
                dropdownContent.style.display = isVisible ? 'none' : 'block';
            }
        });
    });
    
    // Add click handlers for dropdown links
    const dropdownLinks = document.querySelectorAll('.dropdown-content a');
    dropdownLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            if (this.getAttribute('onclick')) {
                e.preventDefault();
                const onclickAttr = this.getAttribute('onclick');
                const langMatch = onclickAttr.match(/'([^']+)'/);
                if (langMatch) {
                    switchLanguage(langMatch[1]);
                }
            }
            // Hide dropdown after selection
            const dropdownContent = this.closest('.dropdown-content');
            if (dropdownContent) {
                dropdownContent.style.display = 'none';
            }
        });
    });
}

// Wait for DOM to be fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDropdownLanguage);
} else {
    // DOM is already loaded
    initDropdownLanguage();
}

// Handle window resize for responsive dropdown positioning
window.addEventListener('resize', function() {
    const dropdownContents = document.querySelectorAll('.dropdown-content');
    dropdownContents.forEach(content => {
        content.style.display = 'none';
    });
});