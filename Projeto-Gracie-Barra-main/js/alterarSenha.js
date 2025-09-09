document.addEventListener('DOMContentLoaded', function() {
    // Elementos do formulário
    const form = document.getElementById('form-alterar-senha');
    const usuarioInput = document.getElementById('usuario');
    const novaSenhaInput = document.getElementById('nova-senha');
    const confirmarSenhaInput = document.getElementById('confirmar-senha');
    const submitButton = document.getElementById('button-alterar');
    const errorMessage = document.getElementById('error-message');
    const successMessage = document.getElementById('success-message');

    // Elementos do indicador de força da senha
    const strengthFill = document.getElementById('strength-fill');
    const strengthText = document.getElementById('strength-text');
    const passwordMatch = document.getElementById('password-match');

    // Elementos dos requisitos
    const reqLength = document.getElementById('req-length');
    const reqUppercase = document.getElementById('req-uppercase');
    const reqLowercase = document.getElementById('req-lowercase');
    const reqNumber = document.getElementById('req-number');
    const reqSpecial = document.getElementById('req-special');

    // Botões de toggle de senha
    const toggleNova = document.getElementById('password-toggle-nova');
    const toggleConfirmar = document.getElementById('password-toggle-confirmar');

    // Função para alternar visibilidade da senha
    function togglePasswordVisibility(input, toggleButton) {
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        
        const eyeIcon = toggleButton.querySelector('.eye-icon');
        if (type === 'text') {
            eyeIcon.innerHTML = `
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            `;
        } else {
            eyeIcon.innerHTML = `
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            `;
        }
    }

    // Event listeners para toggle de senha
    toggleNova.addEventListener('click', () => {
        togglePasswordVisibility(novaSenhaInput, toggleNova);
    });

    toggleConfirmar.addEventListener('click', () => {
        togglePasswordVisibility(confirmarSenhaInput, toggleConfirmar);
    });

    // Função para verificar requisitos da senha
    function checkPasswordRequirements(password) {
        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        };

        // Atualizar indicadores visuais
        updateRequirement(reqLength, requirements.length);
        updateRequirement(reqUppercase, requirements.uppercase);
        updateRequirement(reqLowercase, requirements.lowercase);
        updateRequirement(reqNumber, requirements.number);
        updateRequirement(reqSpecial, requirements.special);

        return requirements;
    }

    // Função para atualizar indicador de requisito
    function updateRequirement(element, isMet) {
        if (isMet) {
            element.classList.add('met');
        } else {
            element.classList.remove('met');
        }
    }

    // Função para calcular força da senha
    function calculatePasswordStrength(password, requirements) {
        if (password.length === 0) {
            return { score: 0, text: 'Digite uma senha', class: '' };
        }

        let score = 0;
        const metRequirements = Object.values(requirements).filter(Boolean).length;
        
        // Pontuação baseada nos requisitos atendidos
        score = metRequirements;

        // Bonificações adicionais
        if (password.length >= 12) score += 0.5;
        if (password.length >= 16) score += 0.5;
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{2,}/.test(password)) score += 0.5;

        // Determinar força
        if (score < 2) {
            return { score: 1, text: 'Muito fraca', class: 'weak' };
        } else if (score < 3) {
            return { score: 2, text: 'Fraca', class: 'weak' };
        } else if (score < 4) {
            return { score: 3, text: 'Razoável', class: 'fair' };
        } else if (score < 5) {
            return { score: 4, text: 'Boa', class: 'good' };
        } else {
            return { score: 5, text: 'Muito forte', class: 'strong' };
        }
    }

    // Função para atualizar indicador de força
    function updatePasswordStrength(password) {
        const requirements = checkPasswordRequirements(password);
        const strength = calculatePasswordStrength(password, requirements);

        // Atualizar barra de força
        strengthFill.className = `strength-fill ${strength.class}`;
        strengthText.textContent = strength.text;
        strengthText.className = `strength-text ${strength.class}`;

        return Object.values(requirements).every(Boolean) && strength.score >= 3;
    }

    // Função para verificar confirmação de senha
    function checkPasswordMatch() {
        const novaSenha = novaSenhaInput.value;
        const confirmarSenha = confirmarSenhaInput.value;

        if (confirmarSenha.length === 0) {
            passwordMatch.textContent = '';
            passwordMatch.className = 'password-match';
            return false;
        }

        if (novaSenha === confirmarSenha) {
            passwordMatch.textContent = '✓ Senhas coincidem';
            passwordMatch.className = 'password-match match';
            return true;
        } else {
            passwordMatch.textContent = '✗ Senhas não coincidem';
            passwordMatch.className = 'password-match no-match';
            return false;
        }
    }

    // Função para validar formulário
    function validateForm() {
        const usuario = usuarioInput.value.trim();
        const novaSenha = novaSenhaInput.value;
        const confirmarSenha = confirmarSenhaInput.value;

        if (!usuario) {
            showError('Por favor, digite seu usuário.');
            return false;
        }

        if (!novaSenha) {
            showError('Por favor, digite uma nova senha.');
            return false;
        }

        const isPasswordStrong = updatePasswordStrength(novaSenha);
        if (!isPasswordStrong) {
            showError('A senha deve atender a todos os requisitos de segurança.');
            return false;
        }

        if (!confirmarSenha) {
            showError('Por favor, confirme sua nova senha.');
            return false;
        }

        if (!checkPasswordMatch()) {
            showError('As senhas não coincidem.');
            return false;
        }

        return true;
    }

    // Função para mostrar erro
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        successMessage.classList.remove('show');
        
        setTimeout(() => {
            errorMessage.classList.remove('show');
        }, 5000);
    }

    // Função para mostrar sucesso
    function showSuccess(message) {
        successMessage.textContent = message;
        successMessage.classList.add('show');
        errorMessage.classList.remove('show');
        
        setTimeout(() => {
            successMessage.classList.remove('show');
        }, 5000);
    }

    // Event listeners
    novaSenhaInput.addEventListener('input', function() {
        updatePasswordStrength(this.value);
        if (confirmarSenhaInput.value) {
            checkPasswordMatch();
        }
    });

    confirmarSenhaInput.addEventListener('input', checkPasswordMatch);

    // Submissão do formulário
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        // Mostrar loading
        submitButton.classList.add('loading');
        submitButton.disabled = true;

        try {
            const formData = new FormData();
            formData.append('usuario', usuarioInput.value.trim());
            formData.append('nova_senha', novaSenhaInput.value);

            const response = await fetch('api/alterar_senha.php', {
                method: 'POST',
                body: formData
            });

            // Verificar se a resposta é válida
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseText = await response.text();
            console.log('Resposta da API:', responseText);

            let result;
            try {
                result = JSON.parse(responseText);
            } catch (parseError) {
                console.error('Erro ao fazer parse do JSON:', parseError);
                console.error('Resposta recebida:', responseText);
                throw new Error('Resposta inválida do servidor');
            }

            if (result.success) {
                showSuccess('Senha alterada com sucesso! Redirecionando...');
                
                // Limpar formulário
                form.reset();
                updatePasswordStrength('');
                passwordMatch.textContent = '';
                passwordMatch.className = 'password-match';

                // Redirecionar após 2 segundos
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                showError(result.message || 'Erro ao alterar senha. Tente novamente.');
            }
        } catch (error) {
            console.error('Erro completo:', error);
            if (error.message.includes('Resposta inválida')) {
                showError('Erro no servidor. Verifique se o PHP está funcionando corretamente.');
            } else {
                showError('Erro de conexão. Verifique sua internet e tente novamente.');
            }
        } finally {
            submitButton.classList.remove('loading');
            submitButton.disabled = false;
        }
    });

    // Limpar mensagens ao focar nos inputs
    [usuarioInput, novaSenhaInput, confirmarSenhaInput].forEach(input => {
        input.addEventListener('focus', () => {
            errorMessage.classList.remove('show');
            successMessage.classList.remove('show');
        });
    });

    // Inicializar indicador de força
    updatePasswordStrength('');
});