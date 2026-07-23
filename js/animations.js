/**
 * Page Transition and Loading Animation Script
 * Provides engaging loading animations for GPA Calculator
 */

document.addEventListener('DOMContentLoaded', function() {
    // Create loader element
    const loaderHtml = `
        <div class="page-loader">
            <div class="loader-content">
                <div class="grade-letters">
                    <div class="grade-letter">G</div>
                    <div class="grade-letter">P</div>
                    <div class="grade-letter">A</div>
                </div>
                <div class="loader-text">Calculating your success...</div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', loaderHtml);
    const pageLoader = document.querySelector('.page-loader');
    
    // Handle link clicks for page transitions
    document.querySelectorAll('a').forEach(link => {
        // Only handle internal links
        if (link.href.includes(window.location.origin) && !link.hasAttribute('data-no-animation')) {
            link.addEventListener('click', function(e) {
                // Don't apply to links with '#' in them (like tabs)
                if (link.href.includes('#')) return;
                
                e.preventDefault();
                const targetUrl = link.href;
                
                // Show loader
                pageLoader.classList.add('active');
                
                // Random loading time between 400ms and 800ms for demo purposes
                const loadingTime = Math.floor(Math.random() * 400) + 400;
                
                setTimeout(() => {
                    window.location.href = targetUrl;
                }, loadingTime);
            });
        }
    });
    
    // Page entry animation
    const container = document.querySelector('.container');
    if (container) {
        container.classList.add('fade-in');
    }
    
    // Event listeners for button click animations
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('mousedown', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('mouseup', function() {
            this.style.transform = '';
        });
    });

    // Add staggered animation to class rows when they're generated
    function addStaggeredAnimations() {
        const classRows = document.querySelectorAll('.class-row');
        classRows.forEach((row, index) => {
            row.style.animationDelay = `${index * 0.1}s`;
        });
    }

    // Observe for new class rows being added
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes.length) {
                addStaggeredAnimations();
            }
        });
    });

    // Target the containers where class rows get added
    const classFieldsContainer = document.getElementById('classFields');
    const classGoalFieldsContainer = document.getElementById('classGoalFields');
    
    // Apply observer if containers exist
    if (classFieldsContainer) {
        observer.observe(classFieldsContainer, { childList: true });
    }
    
    if (classGoalFieldsContainer) {
        observer.observe(classGoalFieldsContainer, { childList: true });
    }
    
    // Add visual feedback for form fields
    document.querySelectorAll('.form-control, .form-select').forEach(field => {
        field.addEventListener('focus', function() {
            this.style.borderWidth = '2px';
        });
        
        field.addEventListener('blur', function() {
            this.style.borderWidth = '1px';
        });
    });
    
    // Special animation for generate fields buttons
    const generateButtons = document.querySelectorAll('#generateFields, #generateGoalFields');
    generateButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Short loading effect
            pageLoader.querySelector('.loader-text').textContent = 'Generating fields...';
            pageLoader.classList.add('active');
            
            setTimeout(() => {
                pageLoader.classList.remove('active');
            }, 300);
        });
    });
    
    // Special animation for calculate buttons
    const calculateButtons = document.querySelectorAll('#calculateBtn, #calculateGradesBtn');
    calculateButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Show calculation animation
            pageLoader.querySelector('.loader-text').textContent = 'Calculating GPA...';
            pageLoader.classList.add('active');
            
            setTimeout(() => {
                pageLoader.classList.remove('active');
            }, 600);
        });
    });
});
