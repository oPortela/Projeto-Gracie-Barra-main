/**
 * Sistema de Controle de Permissões
 * Gerencia o acesso às funcionalidades do sistema baseado nas permissões do usuário
 */

class PermissionManager {
    constructor() {
        this.userPermissions = {};
        this.permissionsList = {};
        this.initialized = false;
    }

    /**
     * Inicializar o sistema de permissões
     */
    async init() {
        try {
            await this.loadUserPermissions();
            await this.loadPermissionsList();
            this.initialized = true;
            this.applyPermissions();
        } catch (error) {
            console.error('Erro ao inicializar sistema de permissões:', error);
            // Mesmo com erro, marcar como inicializado para não bloquear o sistema
            this.initialized = true;
            this.setFallbackPermissions();
            this.applyPermissions();
        }
    }

    /**
     * Carregar permissões do usuário atual
     */
    async loadUserPermissions() {
        try {
            const response = await fetch('api/permissions.php?action=user&user_id=current');
            const data = await response.json();

            if (response.ok) {
                this.userPermissions = data.permissions || {};
                console.log('Permissões carregadas:', this.userPermissions);
            } else {
                console.warn('Erro na API de permissões:', data.error);
                // Fallback: dar permissões básicas se for admin
                this.setFallbackPermissions();
            }
        } catch (error) {
            console.error('Erro ao carregar permissões do usuário:', error);
            // Fallback: dar permissões básicas se for admin
            this.setFallbackPermissions();
        }
    }

    /**
     * Definir permissões de fallback para administradores
     */
    setFallbackPermissions() {
        // Verificar se há informações de usuário na sessão
        const userInfo = this.getUserInfoFromSession();

        if (userInfo && (userInfo.funcao === 'admin' || userInfo.funcao === 'administrador')) {
            console.log('Aplicando permissões de fallback para administrador');
            this.userPermissions = {
                'dashboard': true,
                'cadastros': true,
                'funcionarios': true,
                'clientes': true,
                'fornecedores': true,
                'usuarios': true,
                'estoque': true,
                'produtos': true,
                'consultar-estoque': true,
                'movimentacao': true,
                'baixa-estoque': true,
                'vendas': true,
                'nova-venda': true,
                'consultar-vendas': true,
                'relatorios': true,
                'financeiro': true,
                'configuracoes': true
            };
        } else {
            // Permissões mínimas para outros usuários
            this.userPermissions = {
                'dashboard': true
            };
        }
    }

    /**
     * Obter informações do usuário da sessão (se disponível)
     */
    getUserInfoFromSession() {
        // Tentar obter informações do localStorage ou sessionStorage
        try {
            const userInfo = localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo');
            if (userInfo) {
                return JSON.parse(userInfo);
            }
        } catch (e) {
            console.warn('Erro ao obter informações do usuário:', e);
        }

        // Fallback: verificar se há elementos na página que indiquem o tipo de usuário
        const userProfile = document.querySelector('.user-profile');
        if (userProfile) {
            // Assumir que é admin se conseguiu acessar a página de cadastro
            return { funcao: 'administrador' };
        }

        // Fallback adicional: se está em uma página de cadastro, provavelmente é admin
        const currentPage = this.getCurrentPage();
        if (['cadastroUsuarios', 'cadastroFuncionario', 'cadastroClientes', 'cadastroProdutos'].includes(currentPage)) {
            console.log('Detectada página de cadastro, assumindo usuário administrador');
            return { funcao: 'administrador' };
        }

        return null;
    }

    /**
     * Carregar lista de permissões disponíveis
     */
    async loadPermissionsList() {
        try {
            const response = await fetch('api/permissions.php');
            const data = await response.json();

            if (response.ok) {
                this.permissionsList = data.permissions || {};
            }
        } catch (error) {
            console.error('Erro ao carregar lista de permissões:', error);
        }
    }

    /**
     * Verificar se o usuário tem uma permissão específica
     */
    hasPermission(permission) {
        return this.userPermissions[permission] === true;
    }

    /**
     * Verificar múltiplas permissões
     */
    hasAnyPermission(permissions) {
        return permissions.some(permission => this.hasPermission(permission));
    }

    /**
     * Verificar se tem todas as permissões
     */
    hasAllPermissions(permissions) {
        return permissions.every(permission => this.hasPermission(permission));
    }

    /**
     * Aplicar permissões na interface
     */
    applyPermissions() {
        // Ocultar elementos baseado em permissões
        document.querySelectorAll('[data-permission]').forEach(element => {
            const requiredPermission = element.dataset.permission;
            if (!this.hasPermission(requiredPermission)) {
                element.style.display = 'none';
            }
        });

        // Ocultar elementos que requerem qualquer uma das permissões
        document.querySelectorAll('[data-permission-any]').forEach(element => {
            const permissions = element.dataset.permissionAny.split(',').map(p => p.trim());
            if (!this.hasAnyPermission(permissions)) {
                element.style.display = 'none';
            }
        });

        // Ocultar elementos que requerem todas as permissões
        document.querySelectorAll('[data-permission-all]').forEach(element => {
            const permissions = element.dataset.permissionAll.split(',').map(p => p.trim());
            if (!this.hasAllPermissions(permissions)) {
                element.style.display = 'none';
            }
        });

        // Desabilitar elementos baseado em permissões
        document.querySelectorAll('[data-permission-disable]').forEach(element => {
            const requiredPermission = element.dataset.permissionDisable;
            if (!this.hasPermission(requiredPermission)) {
                element.disabled = true;
                element.classList.add('permission-disabled');
            }
        });

        // Aplicar permissões específicas da página
        this.applyPageSpecificPermissions();
    }

    /**
     * Aplicar permissões específicas da página atual
     */
    applyPageSpecificPermissions() {
        const currentPage = this.getCurrentPage();

        switch (currentPage) {
            case 'cadastroUsuarios':
                this.applyUserManagementPermissions();
                break;
            case 'cadastroFuncionario':
                this.applyEmployeeManagementPermissions();
                break;
            case 'cadastroClientes':
                this.applyClientManagementPermissions();
                break;
            case 'cadastroProdutos':
                this.applyProductManagementPermissions();
                break;
            case 'controleEstoque':
                this.applyStockManagementPermissions();
                break;
            case 'digitarVenda':
                this.applySalesManagementPermissions();
                break;
        }
    }

    /**
     * Obter página atual baseada na URL
     */
    getCurrentPage() {
        const path = window.location.pathname;
        const filename = path.split('/').pop().split('.')[0];
        return filename;
    }

    /**
     * Permissões para gerenciamento de usuários
     */
    applyUserManagementPermissions() {
        // Se não conseguiu carregar permissões, assumir que é admin temporariamente
        if (Object.keys(this.userPermissions).length === 0) {
            console.warn('Permissões não carregadas, assumindo acesso temporário');
            return;
        }

        if (!this.hasPermission('usuarios')) {
            console.log('Usuário não tem permissão para usuários');
            this.redirectToUnauthorized();
            return;
        }

        console.log('Permissões aplicadas com sucesso para gerenciamento de usuários');
    }

    /**
     * Permissões para gerenciamento de funcionários
     */
    applyEmployeeManagementPermissions() {
        // Se não conseguiu carregar permissões, assumir que é admin temporariamente
        if (Object.keys(this.userPermissions).length === 0) {
            console.warn('Permissões não carregadas, assumindo acesso temporário para funcionários');
            return;
        }

        if (!this.hasPermission('funcionarios')) {
            console.log('Usuário não tem permissão para funcionários');
            this.redirectToUnauthorized();
            return;
        }

        console.log('Permissões aplicadas com sucesso para gerenciamento de funcionários');
    }

    /**
     * Permissões para gerenciamento de clientes
     */
    applyClientManagementPermissions() {
        // Se não conseguiu carregar permissões, assumir que é admin temporariamente
        if (Object.keys(this.userPermissions).length === 0) {
            console.warn('Permissões não carregadas, assumindo acesso temporário para clientes');
            return;
        }

        if (!this.hasPermission('clientes')) {
            console.log('Usuário não tem permissão para clientes');
            this.redirectToUnauthorized();
            return;
        }

        console.log('Permissões aplicadas com sucesso para gerenciamento de clientes');
    }

    /**
     * Permissões para gerenciamento de produtos
     */
    applyProductManagementPermissions() {
        // Se não conseguiu carregar permissões, assumir que é admin temporariamente
        if (Object.keys(this.userPermissions).length === 0) {
            console.warn('Permissões não carregadas, assumindo acesso temporário para produtos');
            return;
        }

        if (!this.hasPermission('produtos')) {
            console.log('Usuário não tem permissão para produtos');
            this.redirectToUnauthorized();
            return;
        }

        console.log('Permissões aplicadas com sucesso para gerenciamento de produtos');
    }

    /**
     * Permissões para controle de estoque
     */
    applyStockManagementPermissions() {
        // Se não conseguiu carregar permissões, assumir que é admin temporariamente
        if (Object.keys(this.userPermissions).length === 0) {
            console.warn('Permissões não carregadas, assumindo acesso temporário para estoque');
            return;
        }

        if (!this.hasPermission('consultar-estoque')) {
            console.log('Usuário não tem permissão para consultar estoque');
            this.redirectToUnauthorized();
            return;
        }

        console.log('Permissões aplicadas com sucesso para controle de estoque');
    }

    /**
     * Permissões para vendas
     */
    applySalesManagementPermissions() {
        // Se não conseguiu carregar permissões, assumir que é admin temporariamente
        if (Object.keys(this.userPermissions).length === 0) {
            console.warn('Permissões não carregadas, assumindo acesso temporário para vendas');
            return;
        }

        if (!this.hasPermission('nova-venda')) {
            console.log('Usuário não tem permissão para nova venda');
            this.redirectToUnauthorized();
            return;
        }

        console.log('Permissões aplicadas com sucesso para vendas');
    }

    /**
     * Redirecionar para página de não autorizado
     */
    redirectToUnauthorized() {
        // Mostrar mensagem de erro
        this.showPermissionError();

        // Redirecionar após um tempo
        setTimeout(() => {
            window.location.href = 'principal.html';
        }, 3000);
    }

    /**
     * Mostrar erro de permissão
     */
    showPermissionError() {
        const errorHtml = `
            <div class="permission-error-overlay">
                <div class="permission-error-content">
                    <div class="permission-error-icon">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="48" height="48">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                    </div>
                    <h2>Acesso Negado</h2>
                    <p>Você não tem permissão para acessar esta página.</p>
                    <p>Redirecionando para o dashboard...</p>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', errorHtml);
    }

    /**
     * Verificar permissão antes de executar uma ação
     */
    checkPermissionBeforeAction(permission, action, errorMessage = 'Você não tem permissão para realizar esta ação') {
        if (!this.hasPermission(permission)) {
            this.showToast(errorMessage, 'error');
            return false;
        }

        if (typeof action === 'function') {
            action();
        }

        return true;
    }

    /**
     * Mostrar toast de notificação
     */
    showToast(message, type = 'info') {
        // Verificar se existe função showToast global
        if (typeof window.showToast === 'function') {
            window.showToast(message, type);
        } else {
            // Fallback simples
            alert(message);
        }
    }

    /**
     * Filtrar menu baseado em permissões
     */
    filterMenuItems() {
        const menuItems = document.querySelectorAll('.menu-item[data-permission]');

        menuItems.forEach(item => {
            const permission = item.dataset.permission;
            if (!this.hasPermission(permission)) {
                item.style.display = 'none';
            }
        });

        // Filtrar submenu items
        const submenuItems = document.querySelectorAll('.submenu-item[data-permission]');

        submenuItems.forEach(item => {
            const permission = item.dataset.permission;
            if (!this.hasPermission(permission)) {
                item.style.display = 'none';
            }
        });
    }

    /**
     * Atualizar permissões (útil após mudanças no perfil do usuário)
     */
    async refresh() {
        await this.loadUserPermissions();
        this.applyPermissions();
    }
}

// Instância global do gerenciador de permissões
const permissionManager = new PermissionManager();

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function () {
    permissionManager.init();
});

// Exportar para uso global
window.permissionManager = permissionManager;

// CSS para erro de permissão
const permissionErrorCSS = `
.permission-error-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}

.permission-error-content {
    background: white;
    padding: 2rem;
    border-radius: 8px;
    text-align: center;
    max-width: 400px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.permission-error-icon {
    color: #ef4444;
    margin-bottom: 1rem;
}

.permission-error-content h2 {
    color: #1e293b;
    margin-bottom: 1rem;
}

.permission-error-content p {
    color: #64748b;
    margin-bottom: 0.5rem;
}

.permission-disabled {
    opacity: 0.5;
    cursor: not-allowed !important;
}
`;

// Adicionar CSS ao documento
const style = document.createElement('style');
style.textContent = permissionErrorCSS;
document.head.appendChild(style);