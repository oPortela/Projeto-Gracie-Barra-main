// DOM Elements
const passwordInput = document.getElementById('senha');
const passwordToggle = document.getElementById('password-toggle');
const loginForm = document.getElementById('form-login');
const usernameInput = document.getElementById('usuario');
const loginButton = document.getElementById('button-logar');
const errorMessage = document.getElementById('error-message');

// Password visibility toggle
let isPasswordVisible = false;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    initializeLogin();
});

function initializeLogin() {
    // Password toggle functionality
    if (passwordToggle) {
        passwordToggle.addEventListener('click', function (e) {
            e.preventDefault();
            togglePasswordVisibility();
        });
    }

    // Form submission
    if (loginForm) {
        loginForm.addEventListener('submit', handleFormSubmit);
    }

    // Input animations
    addInputAnimations();

    // Keyboard navigation
    addKeyboardNavigation();

    // Add entrance animation
    addEntranceAnimation();
}

function togglePasswordVisibility() {
    isPasswordVisible = !isPasswordVisible;

    if (isPasswordVisible) {
        passwordInput.type = 'text';
        passwordToggle.innerHTML = `
            <svg class="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
        `;
    } else {
        passwordInput.type = 'password';
        passwordToggle.innerHTML = `
            <svg class="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
        `;
    }
}

function handleFormSubmit(e) {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Clear previous error
    hideError();

    // Basic validation
    if (!username) {
        showError('Por favor, insira o nome de usuário.');
        usernameInput.focus();
        return;
    }

    if (!password) {
        showError('Por favor, insira a senha.');
        passwordInput.focus();
        return;
    }

    if (username.length < 3) {
        showError('O nome de usuário deve ter pelo menos 3 caracteres.');
        usernameInput.focus();
        return;
    }

    if (password.length < 3) {
        showError('A senha deve ter pelo menos 3 caracteres.');
        passwordInput.focus();
        return;
    }

    // Simulate login process
    showLoading();

    // Chamada para o autenticador
    fetch('./api/authentication.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `usuario=${encodeURIComponent(username)}&senha=${encodeURIComponent(password)}`
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            hideLoading();

            if (data.success) {
                showSuccess(data.message || 'Login realizado com sucesso!');
                // Pequeno delay para mostrar a mensagem de sucesso antes do redirect
                setTimeout(() => {
                    window.location.href = 'principal.html';
                }, 1000);
            } else {
                showError(data.message || 'Erro no login. Tente novamente.');
            }
        })
        .catch(error => {
            hideLoading();
            console.error('Erro no fetch:', error);
            showError('Erro na comunicação com o servidor. Verifique sua conexão.');
        });
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    errorMessage.style.backgroundColor = '#fef2f2';
    errorMessage.style.color = '#dc2626';
    errorMessage.style.borderColor = '#fecaca';
}

function showSuccess(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    errorMessage.style.backgroundColor = '#f0fdf4';
    errorMessage.style.color = '#16a34a';
    errorMessage.style.borderColor = '#bbf7d0';
}

function hideError() {
    errorMessage.classList.remove('show');
}

function showLoading() {
    loginButton.disabled = true;
    loginButton.classList.add('loading');
}

function hideLoading() {
    loginButton.disabled = false;
    loginButton.classList.remove('loading');
}

function addInputAnimations() {
    const inputs = document.querySelectorAll('input[type="text"], input[type="password"]');

    inputs.forEach(input => {
        // Focus animation
        input.addEventListener('focus', function () {
            this.parentElement.classList.add('focused');
        });

        // Blur animation
        input.addEventListener('blur', function () {
            this.parentElement.classList.remove('focused');
            validateInput(this);
        });

        // Input event for real-time validation
        input.addEventListener('input', function () {
            validateInput(this);
        });
    });
}

function validateInput(input) {
    const value = input.value.trim();
    const inputGroup = input.parentElement.classList.contains('password-container')
        ? input.parentElement.parentElement
        : input.parentElement;

    // Remove existing validation classes
    inputGroup.classList.remove('error', 'success');

    if (input.id === 'usuario') {
        if (value.length === 0) {
            inputGroup.classList.add('error');
        } else if (value.length >= 3) {
            inputGroup.classList.add('success');
        }
    }

    if (input.id === 'senha') {
        if (value.length === 0) {
            inputGroup.classList.add('error');
        } else if (value.length >= 6) {
            inputGroup.classList.add('success');
        }
    }
}

function addKeyboardNavigation() {
    document.addEventListener('keydown', function (e) {
        // Enter key on username field focuses password
        if (e.key === 'Enter' && document.activeElement === usernameInput) {
            e.preventDefault();
            passwordInput.focus();
        }

        // Escape key clears focus
        if (e.key === 'Escape') {
            document.activeElement.blur();
        }
    });
}

function addEntranceAnimation() {
    const container = document.getElementById('container');
    if (container) {
        container.style.opacity = '0';
        container.style.transform = 'translateY(20px) scale(0.95)';

        setTimeout(() => {
            container.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            container.style.opacity = '1';
            container.style.transform = 'translateY(0) scale(1)';
        }, 100);
    }
}

// Add additional CSS for input validation states
const additionalCSS = `
    .input-group.focused input {
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(49, 125, 195, 0.1);
        transform: translateY(-2px);
    }
    
    .input-group.error input {
        border-color: var(--error);
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
    
    .input-group.success input {
        border-color: var(--success);
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
    }
    
    .error-message.show {
        display: block;
        animation: slideIn 0.3s ease-out;
    }
    
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;

// Inject additional CSS
const style = document.createElement('style');
style.textContent = additionalCSS;
document.head.appendChild(style);