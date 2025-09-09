document.addEventListener('DOMContentLoaded', function() {
    // Elementos DOM
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const submenuPanel = document.getElementById('submenu-panel');
    const submenuClose = document.getElementById('submenu-close');
    const submenuTitle = document.getElementById('submenu-title');
    
    // Elementos das tabs
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Elementos do formulário de perfil
    const formPerfil = document.getElementById('form-perfil');
    const btnSalvarPerfil = document.getElementById('btn-salvar-perfil');
    const btnCancelarPerfil = document.getElementById('btn-cancelar-perfil');
    
    // Elementos do formulário de senha
    const formSenha = document.getElementById('form-senha');
    const btnSalvarSenha = document.getElementById('btn-salvar-senha');
    const btnCancelarSenha = document.getElementById('btn-cancelar-senha');
    const novaSenhaInput = document.getElementById('nova_senha');
    const confirmarSenhaInput = document.getElementById('confirmar_senha');
    const strengthFill = document.getElementById('strength-fill');
    const strengthText = document.getElementById('strength-text');
    const passwordMatch = document.getElementById('password-match');
    
    // Elementos de informações do sistema
    const tempoOnlineElement = document.getElementById('tempo-online');
    const navegadorElement = document.getElementById('navegador');
    const resolucaoElement = document.getElementById('resolucao');
    const currentIpElement = document.getElementById('current-ip');
    const currentTimeElement = document.getElementById('current-time');
    
    // Elementos de preferências
    const darkModeToggle = document.getElementById('dark-mode');
    const notificationsToggle = document.getElementById('notifications');
    const autoSaveToggle = document.getElementById('auto-save');
    
    // Dados originais do usuário
    let dadosOriginais = {};
    let inicioSessao = new Date();

    // Inicialização
    init();

    function init() {
        setupEventListeners();
        setupSidebar();
        carregarDadosUsuario();
        atualizarInformacoesSistema();
        iniciarTempoOnline();
        carregarPreferencias();
    }

    function setupEventListeners() {
        // Sidebar events
        sidebarToggle?.addEventListener('click', toggleSidebar);
        overlay?.addEventListener('click', closeSidebar);
        submenuClose?.addEventListener('click', closeSubmenu);
        
        // Tab events
        tabButtons.forEach(button => {
            button.addEventListener('click', () => switchTab(button.dataset.tab));
        });
        
        // Form events
        formPerfil.addEventListener('submit', salvarPerfil);
        btnCancelarPerfil.addEventListener('click', cancelarEdicaoPerfil);
        
        formSenha.addEventListener('submit', alterarSenha);
        btnCancelarSenha.addEventListener('click', cancelarAlteracaoSenha);
        
        // Password events
        novaSenhaInput.addEventListener('input', function() {
            updatePasswordStrength(this.value);
            if (confirmarSenhaInput.value) {
                checkPasswordMatch();
            }
        });
        
        confirmarSenhaInput.addEventListener('input', checkPasswordMatch);
        
        // Password toggle events
        document.querySelectorAll('.password-toggle').forEach(toggle => {
            toggle.addEventListener('click', function() {
                const targetId = this.dataset.target;
                const targetInput = document.getElementById(targetId);
                togglePasswordVisibility(targetInput, this);
            });
        });
        
        // Preferences events
        darkModeToggle.addEventListener('change', toggleDarkMode);
        notificationsToggle.addEventListener('change', savePreferences);
        autoSaveToggle.addEventListener('change', savePreferences);
        
        // ESC key to close submenu
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeSubmenu();
            }
        });
    }

    function setupSidebar() {
        // Menu items with submenu
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', function(e) {
                const submenuType = this.getAttribute('data-submenu');
                
                if (submenuType && this.classList.contains('has-submenu')) {
                    e.preventDefault();
                    
                    // Remove active from all items
                    menuItems.forEach(menuItem => {
                        menuItem.classList.remove('active');
                    });
                    
                    // Add active to clicked item
                    this.classList.add('active');
                    
                    // Show corresponding submenu
                    const titles = {
                        'cadastro': 'Cadastro',
                        'estoque': 'Estoque',
                        'vendas': 'Vendas'
                    };
                    
                    showSubmenu(submenuType, titles[submenuType]);
                } else if (submenuType === 'dashboard') {
                    // For dashboard, just remove active from others and add to dashboard
                    menuItems.forEach(menuItem => {
                        menuItem.classList.remove('active');
                    });
                    this.classList.add('active');
                    closeSubmenu();
                }
            });
        });

        // Submenu items
        const submenuItems = document.querySelectorAll('.submenu-item');
        submenuItems.forEach(item => {
            item.addEventListener('click', function() {
                setTimeout(() => {
                    closeSubmenu();
                    document.querySelectorAll('.menu-item.has-submenu').forEach(menuItem => {
                        menuItem.classList.remove('active');
                    });
                }, 200);
            });
        });
    }

    function showSubmenu(submenuType, title) {
        // Hide all submenu sections
        document.querySelectorAll('.submenu-section').forEach(section => {
            section.style.display = 'none';
        });

        // Show specific section
        const targetSection = document.getElementById(`submenu-${submenuType}`);
        if (targetSection) {
            targetSection.style.display = 'flex';
            submenuTitle.textContent = title;
            submenuPanel.classList.add('open');
        }
    }

    function toggleSidebar() {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('show');
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
        closeSubmenu();
    }

    function closeSubmenu() {
        submenuPanel.classList.remove('open');
        document.querySelectorAll('.menu-item.has-submenu').forEach(item => {
            item.classList.remove('active');
        });
    }

    // Tab Management
    function switchTab(tabName) {
        // Update tab buttons
        tabButtons.forEach(button => {
            button.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update tab contents
        tabContents.forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`tab-${tabName}`).classList.add('active');
    }

    // User Data Management
    async function carregarDadosUsuario() {
        try {
            const response = await fetch('api/authentication.php?action=get_user_data');
            const result = await response.json();
            
            if (result.success) {
                const userData = result.data;
                dadosOriginais = { ...userData };
                
                // Preencher formulário
                document.getElementById('nome').value = userData.nome || '';
                document.getElementById('usuario').value = userData.usuario || '';
                document.getElementById('cpf').value = formatarCPF(userData.cpf) || '';
                document.getElementById('funcao').value = userData.funcao || '';
                document.getElementById('data_cadastro').value = formatarData(userData.data_cadastro) || '';
                document.getElementById('ultimo_login').value = formatarDataHora(userData.ultimo_login) || '';
                
            } else {
                showError('Erro ao carregar dados do usuário: ' + (result.message || 'Erro desconhecido'));
            }
        } catch (error) {
            console.error('Erro ao carregar dados do usuário:', error);
            showError('Erro de conexão ao carregar dados do usuário');
        }
    }

    async function salvarPerfil(e) {
        e.preventDefault();
        
        btnSalvarPerfil.classList.add('loading');
        btnSalvarPerfil.disabled = true;

        try {
            const formData = new FormData(formPerfil);
            
            const response = await fetch('api/authentication.php?action=update_profile', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                showSuccess('Perfil atualizado com sucesso!');
                dadosOriginais = { ...Object.fromEntries(formData) };
            } else {
                showError(result.message || 'Erro ao atualizar perfil');
            }
        } catch (error) {
            console.error('Erro ao salvar perfil:', error);
            showError('Erro de conexão ao salvar perfil');
        } finally {
            btnSalvarPerfil.classList.remove('loading');
            btnSalvarPerfil.disabled = false;
        }
    }

    function cancelarEdicaoPerfil() {
        // Restaurar dados originais
        document.getElementById('nome').value = dadosOriginais.nome || '';
        // Outros campos readonly não precisam ser restaurados
    }

    // Password Management
    async function alterarSenha(e) {
        e.preventDefault();
        
        if (!validarFormularioSenha()) {
            return;
        }

        btnSalvarSenha.classList.add('loading');
        btnSalvarSenha.disabled = true;

        try {
            const formData = new FormData(formSenha);
            
            const response = await fetch('api/authentication.php?action=change_password', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                showSuccess('Senha alterada com sucesso!');
                formSenha.reset();
                updatePasswordStrength('');
                passwordMatch.textContent = '';
                passwordMatch.className = 'password-match';
            } else {
                showError(result.message || 'Erro ao alterar senha');
            }
        } catch (error) {
            console.error('Erro ao alterar senha:', error);
            showError('Erro de conexão ao alterar senha');
        } finally {
            btnSalvarSenha.classList.remove('loading');
            btnSalvarSenha.disabled = false;
        }
    }

    function cancelarAlteracaoSenha() {
        formSenha.reset();
        updatePasswordStrength('');
        passwordMatch.textContent = '';
        passwordMatch.className = 'password-match';
    }

    function validarFormularioSenha() {
        const senhaAtual = document.getElementById('senha_atual').value;
        const novaSenha = novaSenhaInput.value;
        const confirmarSenha = confirmarSenhaInput.value;

        if (!senhaAtual) {
            showError('Digite sua senha atual');
            return false;
        }

        if (!novaSenha) {
            showError('Digite uma nova senha');
            return false;
        }

        if (!isPasswordStrong(novaSenha)) {
            showError('A nova senha deve atender aos requisitos de segurança');
            return false;
        }

        if (novaSenha !== confirmarSenha) {
            showError('As senhas não coincidem');
            return false;
        }

        return true;
    }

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

    function updatePasswordStrength(password) {
        if (password.length === 0) {
            strengthFill.className = 'strength-fill';
            strengthText.textContent = 'Digite uma senha';
            strengthText.className = 'strength-text';
            return false;
        }

        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        };

        const metRequirements = Object.values(requirements).filter(Boolean).length;
        let strength, text;

        if (metRequirements < 2) {
            strength = 'weak';
            text = 'Muito fraca';
        } else if (metRequirements < 3) {
            strength = 'weak';
            text = 'Fraca';
        } else if (metRequirements < 4) {
            strength = 'fair';
            text = 'Razoável';
        } else if (metRequirements < 5) {
            strength = 'good';
            text = 'Boa';
        } else {
            strength = 'strong';
            text = 'Muito forte';
        }

        strengthFill.className = `strength-fill ${strength}`;
        strengthText.textContent = text;
        strengthText.className = `strength-text ${strength}`;

        return metRequirements >= 4;
    }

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

    function isPasswordStrong(password) {
        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        };

        return Object.values(requirements).filter(Boolean).length >= 4;
    }

    // System Information
    function atualizarInformacoesSistema() {
        // Detectar navegador
        const userAgent = navigator.userAgent;
        let navegador = 'Desconhecido';
        
        if (userAgent.includes('Chrome')) navegador = 'Google Chrome';
        else if (userAgent.includes('Firefox')) navegador = 'Mozilla Firefox';
        else if (userAgent.includes('Safari')) navegador = 'Safari';
        else if (userAgent.includes('Edge')) navegador = 'Microsoft Edge';
        
        navegadorElement.textContent = navegador;
        
        // Resolução da tela
        const resolucao = `${screen.width} x ${screen.height}`;
        resolucaoElement.textContent = resolucao;
        
        // IP e horário da sessão
        currentTimeElement.textContent = formatarDataHora(new Date());
        
        // Buscar IP (simulado)
        fetch('https://api.ipify.org?format=json')
            .then(response => response.json())
            .then(data => {
                currentIpElement.textContent = `IP: ${data.ip}`;
            })
            .catch(() => {
                currentIpElement.textContent = 'IP: Não disponível';
            });
    }

    function iniciarTempoOnline() {
        function atualizarTempo() {
            const agora = new Date();
            const diferenca = agora - inicioSessao;
            
            const horas = Math.floor(diferenca / (1000 * 60 * 60));
            const minutos = Math.floor((diferenca % (1000 * 60 * 60)) / (1000 * 60));
            
            tempoOnlineElement.textContent = `${horas}h ${minutos}m`;
        }
        
        atualizarTempo();
        setInterval(atualizarTempo, 60000); // Atualizar a cada minuto
    }

    // Preferences Management
    function carregarPreferencias() {
        const preferences = JSON.parse(localStorage.getItem('userPreferences') || '{}');
        
        darkModeToggle.checked = preferences.darkMode || false;
        notificationsToggle.checked = preferences.notifications !== false; // Default true
        autoSaveToggle.checked = preferences.autoSave !== false; // Default true
        
        if (preferences.darkMode) {
            document.body.classList.add('dark-mode');
        }
    }

    function savePreferences() {
        const preferences = {
            darkMode: darkModeToggle.checked,
            notifications: notificationsToggle.checked,
            autoSave: autoSaveToggle.checked
        };
        
        localStorage.setItem('userPreferences', JSON.stringify(preferences));
    }

    function toggleDarkMode() {
        if (darkModeToggle.checked) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        savePreferences();
    }

    // Utility Functions
    function formatarCPF(cpf) {
        if (!cpf) return '';
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }

    function formatarData(dataString) {
        if (!dataString) return '';
        try {
            const data = new Date(dataString);
            return data.toLocaleDateString('pt-BR');
        } catch (error) {
            return dataString;
        }
    }

    function formatarDataHora(dataString) {
        if (!dataString) return '';
        try {
            const data = new Date(dataString);
            return data.toLocaleString('pt-BR');
        } catch (error) {
            return dataString;
        }
    }

    function showError(message) {
        // Simple alert for now - could be replaced with a toast notification
        alert('Erro: ' + message);
    }

    function showSuccess(message) {
        // Simple alert for now - could be replaced with a toast notification
        alert('Sucesso: ' + message);
    }

    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1024) {
            sidebar.classList.remove('open');
            overlay.classList.remove('show');
        }
    });
});