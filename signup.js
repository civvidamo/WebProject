document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    const googleSignup = document.getElementById('googleSignup');
    const showLogin = document.getElementById('showLogin');
    
    const inputs = {
        firstName: document.getElementById('firstName'),
        lastName: document.getElementById('lastName'),
        email: document.getElementById('email'),
        phone: document.getElementById('phone'),
        password: document.getElementById('password'),
        confirmPassword: document.getElementById('confirmPassword'),
        birthDate: document.getElementById('birthDate')
    };
    const termsCheckbox = document.getElementById('terms');

    // 🔥 VALIDATION FUNCTIONS
    function validateName(name) {
        const trimmed = name.trim();
        return trimmed.length >= 2 && /^[a-zA-Z\s]+$/.test(trimmed);
    }

    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        return emailRegex.test(email.trim());
    }

    // 🔥 PHONE: STRICT 11 DIGITS STARTING WITH 09
    function validatePhone(phone) {
        const cleaned = phone.replace(/[\s\-\+\$\$]/g, '');
        return cleaned.length === 11 && cleaned.startsWith('09') && /^\d{11}$/.test(cleaned);
    }

    // 🔥 SIMPLE PASSWORD: JUST 6+ CHARACTERS
    function validatePassword(password) {
        return password.length >= 6;
    }

    function validateAge(birthDate) {
        const today = new Date();
        const birth = new Date(birthDate + 'T00:00:00');
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age >= 18;
    }

    // Remove all errors
    function clearAllErrors() {
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        Object.values(inputs).forEach(input => {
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

    // 🔥 MAIN FORM VALIDATION
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        clearAllErrors();
        
        const users = JSON.parse(localStorage.getItem('luxurystay_users')) || [];

        // 1. First Name
        if (!validateName(inputs.firstName.value)) {
            showError(inputs.firstName, 'First name: 2+ letters only (A-Z)');
            return;
        }

        // 2. Last Name
        if (!validateName(inputs.lastName.value)) {
            showError(inputs.lastName, 'Last name: 2+ letters only (A-Z)');
            return;
        }

        // 3. Email
        const email = inputs.email.value.trim();
        if (!validateEmail(email)) {
            showError(inputs.email, 'Valid email required');
            return;
        }
        if (users.find(u => u.email === email)) {
            showError(inputs.email, '❌ Email already registered!');
            return;
        }

        // 4. PHONE - STRICT 11 DIGITS STARTING 09
        if (!validatePhone(inputs.phone.value)) {
            showError(inputs.phone, 'Phone: Exactly 11 digits starting with 09\n(e.g. 09xxxxxxxxx)');
            return;
        }
        const phoneClean = inputs.phone.value.replace(/[\s\-\+\$\$]/g, '');
        if (users.find(u => u.phone.replace(/[\s\-\+\$\$]/g, '') === phoneClean)) {
            showError(inputs.phone, '❌ Phone number already registered!');
            return;
        }

        // 5. SIMPLE PASSWORD
        const password = inputs.password.value;
        if (!validatePassword(password)) {
            showError(inputs.password, 'Password must be 6+ characters');
            return;
        }

        // 6. Confirm Password
        if (password !== inputs.confirmPassword.value) {
            showError(inputs.confirmPassword, 'Passwords do not match!');
            return;
        }

        // 7. Birth Date
        if (!validateAge(inputs.birthDate.value)) {
            showError(inputs.birthDate, '❌ Must be 18+ years old');
            return;
        }

        // 8. Terms
        if (!termsCheckbox.checked) {
            const termsLabel = termsCheckbox.parentNode;
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = '✅ Please accept Terms & Conditions';
            errorDiv.style.cssText = `
                color: #e74c3c;
                font-size: 0.85rem;
                margin-top: 0.5rem;
                font-weight: 500;
                margin-left: 25px;
            `;
            termsLabel.appendChild(errorDiv);
            termsCheckbox.focus();
            return;
        }

        // ✅ CREATE USER
        const newUser = {
            id: Date.now(),
            firstName: inputs.firstName.value.trim(),
            lastName: inputs.lastName.value.trim(),
            email: email,
            phone: inputs.phone.value,
            phoneClean: phoneClean,
            password: password,
            birthDate: inputs.birthDate.value,
            joinedDate: new Date().toISOString(),
            isVerified: false
        };

        users.push(newUser);
        localStorage.setItem('luxurystay_users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(newUser));

        // Success
        const signupBtn = document.querySelector('.signup-btn');
        signupBtn.innerHTML = '<i class="fas fa-check"></i> Account Created!';
        signupBtn.style.background = 'linear-gradient(45deg, #27ae60, #2ecc71)';
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    });

    // 🔥 REAL-TIME VALIDATION
    function setupBlurValidation(input, validator, errorMsg) {
        input.addEventListener('blur', function() {
            if (this.value.trim() && !validator(this.value)) {
                showError(this, errorMsg);
            }
        });
    }

    setupBlurValidation(inputs.firstName, validateName, '2+ letters only (A-Z)');
    setupBlurValidation(inputs.lastName, validateName, '2+ letters only (A-Z)');
    setupBlurValidation(inputs.email, validateEmail, 'Valid email required');
    setupBlurValidation(inputs.phone, validatePhone, '11 digits starting with 09');
    setupBlurValidation(inputs.password, validatePassword, '6+ characters minimum');

    // Password match check
    inputs.confirmPassword.addEventListener('blur', function() {
        if (this.value && this.value !== inputs.password.value) {
            showError(this, 'Passwords do not match!');
        }
    });

    // Clear errors on typing
    Object.values(inputs).forEach(input => {
        input.addEventListener('input', clearAllErrors);
    });

    // Phone auto-format
    inputs.phone.addEventListener('input', function() {
        let value = this.value.replace(/\D/g, '');
        if (value.startsWith('09') && value.length <= 11) {
            if (value.length >= 2) {
                value = '09' + value.substring(2);
            }
            this.value = value;
        }
    });

    // Enter key
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && signupForm.contains(document.activeElement)) {
            signupForm.dispatchEvent(new Event('submit'));
        }
    });

    // Birth date limits
    const today = new Date().toISOString().split('T')[0];
    inputs.birthDate.setAttribute('max', today);
});