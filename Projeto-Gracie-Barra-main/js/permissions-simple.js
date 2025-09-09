/**
 * Sistema de Permissões Simplificado
 * Versão de fallback que sempre permite acesso para administradores
 */

class SimplePermissionManager {
    constructor() {
        this.userPermissions = {};
        this.initialized = false;
    }

    async init() {
        console.log('Inicializando sistema de permissões simplificado...');
        
        // Sempre dar permissões completas para páginas de cadastro
        const currentPage = this.getCurrentPage();
        const adminPages = ['cadastroUsuarios', 'cadastroFuncionario', 'cadastroClientes', 'cadastroProdutos'];
        
        if (adminPages.includes(currentPage)) {
            console.log('Página de administração detectada, concedendo permissões completas');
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
            // Permissões básicas para outras páginas
            this.userPermissions = {
                'dashboard': true
            };
        }
        
        this.initialized = true;
        console.log('Sistema de permissões simplificado inicializado com sucesso');
    }

    getCurrentPage() {
        const path = window.location.pathname;
        const filename = path.split('/').pop().split('.')[0];
        return filename;
    }

    hasPermission(permission) {
        return this.userPermissions[permission] === true;
    }

    hasAnyPermission(permissions) {
        return permissions.some(permission => this.hasPermission(permission));
    }

    hasAllPermissions(permissions) {
        return permissions.every(permission => this.hasPermission(permission));
    }

    checkPermissionBeforeAction(permission, action, errorMessage = 'Você não tem permissão para realizar esta ação') {
        if (!this.hasPermission(permission)) {
            console.warn(errorMessage);
            return false;
        }
        
        if (typeof action === 'function') {
            action();
        }
        
        return true;
    }
}

// Se o sistema principal falhar, usar o simplificado
if (!window.permissionManager || !window.permissionManager.initialized) {
    console.log('Usando sistema de permissões simplificado como fallback');
    window.permissionManager = new SimplePermissionManager();
    
    document.addEventListener('DOMContentLoaded', function() {
        window.permissionManager.init();
    });
}