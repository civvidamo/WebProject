document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const googleSignin = document.getElementById('googleSignin');
    const showSignup = document.getElementById('showSignup');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const rememberCheckbox = document.getElementById('remember');

    // Load saved credentials if "Remember me" was checked
    if (localStorage.getItem('rememberMe')) {
        emailInput.value = localStorage.getItem('savedEmail') || '';
        passwordInput.value = localStorage.getItem('savedPassword') || '';
        rememberCheckbox.checked = true;
    }

    // Validation Functions
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function validatePassword(password) {
        return password.length >= 6;
    }

    // Remove all error messages
    function clearAllErrors() {
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        document.querySelectorAll('input').forEach(input => {
            input.style.borderColor = 'rgba(212, 175, 55, 0.2)';
        });
    }

    // Show single error
    function showError(input, message) {
        clearAllErrors();
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #e74c3c;
            font-size: 0.85rem;
            margin-top: 0.25rem;
            font-weight: 500;
        `;
        input.parentNode.appendChild(errorDiv);
        input.style.borderColor = '#e74c3c';
        input.focus();
        input.select();
    }

    // Form Submission - MAIN VALIDATION ONLY HERE
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        clearAllErrors();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        let isValid = true;

        // Validate Email
        if (!email) {
            showError(emailInput, 'Email is required');
            return;
        } else if (!validateEmail(email)) {
            showError(emailInput, 'Please enter a valid email address');
            return;
        }

        // Validate Password
        if (!password) {
            showError(passwordInput, 'Password is required');
            return;
        } else if (!validatePassword(password)) {
            showError(passwordInput, 'Password must be at least 6 characters');
            return;
        }

        // Check if user exists
        const users = JSON.parse(localStorage.getItem('luxurystay_users')) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Save credentials if "Remember me" is checked
            if (rememberCheckbox.checked) {
                localStorage.setItem('rememberMe', 'true');
                localStorage.setItem('savedEmail', email);
                localStorage.setItem('savedPassword', password);
            } else {
                localStorage.removeItem('rememberMe');
                localStorage.removeItem('savedEmail');
                localStorage.removeItem('savedPassword');
            }

            localStorage.setItem('currentUser', JSON.stringify(user));
            
            // Success message
            const loginBtn = document.querySelector('.login-btn');
            const successDiv = document.createElement('div');
            successDiv.className = 'success-message';
            successDiv.style.cssText = `
                background: linear-gradient(45deg, #27ae60, #2ecc71);
                color: white;
                padding: 1rem;
                border-radius: 10px;
                text-align: center;
                font-weight: 500;
                margin-bottom: 1rem;
            `;
            successDiv.textContent = 'Login successful! Redirecting...';
            loginBtn.parentNode.insertBefore(successDiv, loginBtn);
            
            setTimeout(() => {
                window.location.href = 'homepage.html';
            }, 1500);
        } else {
            showError(passwordInput, 'Invalid email or password');
            passwordInput.value = '';
        }
    });

    // Google Sign In
    googleSignin.addEventListener('click', function(e) {
        e.preventDefault();
        alert('Google Sign In - Demo Mode\n(Create account first to test login!)');
    });

    // Navigate to Signup
    showSignup.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'signup.html';
    });

    // SINGLE BLUR VALIDATION - NO LOOPING
    function setupBlurValidation(input, validator, errorMsg) {
        input.addEventListener('blur', function() {
            clearAllErrors();
            if (this.value && !validator(this.value)) {
                showError(this, errorMsg);
            }
        });
    }

    setupBlurValidation(emailInput, validateEmail, 'Please enter a valid email address');
    setupBlurValidation(passwordInput, validatePassword, 'Password must be at least 6 characters');

    // Clear errors on typing
    [emailInput, passwordInput].forEach(input => {
        input.addEventListener('input', clearAllErrors);
    });

    // Enter key
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && loginForm.contains(document.activeElement)) {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });
});