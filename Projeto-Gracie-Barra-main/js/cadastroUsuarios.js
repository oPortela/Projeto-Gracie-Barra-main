// Variáveis globais
let users = [];
let currentPage = 1;
let recordsPerPage = 25;
let totalRecords = 0;
let currentEditingId = null;
let sortColumn = 'id';
let sortDirection = 'asc';

// Elementos DOM
const elements = {
    // Sidebar e navegação
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebar: document.getElementById('sidebar'),
    sidebarOverlay: document.getElementById('sidebar-overlay'),
    submenuPanel: document.getElementById('submenu-panel'),
    submenuClose: document.getElementById('submenu-close'),
    
    // Tabela e dados
    usersTableBody: document.getElementById('users-table-body'),
    searchInput: document.getElementById('search-input'),
    selectAll: document.getElementById('select-all'),
    
    // Modal
    userModal: document.getElementById('user-modal'),
    modalTitle: document.getElementById('modal-title'),
    userForm: document.getElementById('user-form'),
    confirmationModal: document.getElementById('confirmation-modal'),
    
    // Botões
    newUserBtn: document.getElementById('new-user-btn'),
    exportBtn: document.getElementById('export-btn'),
    saveBtn: document.getElementById('save-btn'),
    cancelBtn: document.getElementById('cancel-btn'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
    
    // Paginação
    recordsPerPageSelect: document.getElementById('records-per-page'),
    paginationInfo: document.getElementById('pagination-info'),
    firstPageBtn: document.getElementById('first-page'),
    prevPageBtn: document.getElementById('prev-page'),
    nextPageBtn: document.getElementById('next-page'),
    lastPageBtn: document.getElementById('last-page'),
    pageNumbers: document.getElementById('page-numbers'),
    
    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
};

// Perfis de permissões pré-definidos
const permissionPresets = {
    administrador: {
        dashboard: true,
        cadastros: true,
        funcionarios: true,
        clientes: true,
        fornecedores: true,
        usuarios: true,
        estoque: true,
        produtos: true,
        'consultar-estoque': true,
        movimentacao: true,
        'baixa-estoque': true,
        vendas: true,
        'nova-venda': true,
        'consultar-vendas': true,
        relatorios: true,
        financeiro: true,
        configuracoes: true
    },
    vendedor: {
        dashboard: true,
        cadastros: true,
        clientes: true,
        vendas: true,
        'nova-venda': true,
        'consultar-vendas': true,
        estoque: true,
        'consultar-estoque': true
    },
    costureira: {
        dashboard: true,
        estoque: true,
        'consultar-estoque': true,
        produtos: true,
        movimentacao: true
    },
    estoquista: {
        dashboard: true,
        estoque: true,
        produtos: true,
        'consultar-estoque': true,
        movimentacao: true,
        'baixa-estoque': true
    }
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initializeTabs();
    initializePermissions();
    loadUsers();
    setupSidebar();
    setupCPFMask();
    
    // Aguardar inicialização do sistema de permissões
    if (window.permissionManager) {
        window.permissionManager.init().then(() => {
            // Aplicar permissões específicas após carregamento
            applyUserManagementPermissions();
        });
    }
});

// Event Listeners
function initializeEventListeners() {
    // Sidebar
    elements.sidebarToggle?.addEventListener('click', toggleSidebar);
    elements.sidebarOverlay?.addEventListener('click', closeSidebar);
    elements.submenuClose?.addEventListener('click', closeSubmenu);
    
    // Modal
    elements.newUserBtn?.addEventListener('click', openNewUserModal);
    elements.cancelBtn?.addEventListener('click', closeModal);
    elements.cancelDeleteBtn?.addEventListener('click', closeConfirmationModal);
    elements.confirmDeleteBtn?.addEventListener('click', confirmDelete);
    
    // Form
    elements.userForm?.addEventListener('submit', handleFormSubmit);
    
    // Pesquisa
    elements.searchInput?.addEventListener('input', debounce(handleSearch, 300));
    
    // Paginação
    elements.recordsPerPageSelect?.addEventListener('change', handleRecordsPerPageChange);
    elements.firstPageBtn?.addEventListener('click', () => goToPage(1));
    elements.prevPageBtn?.addEventListener('click', () => goToPage(currentPage - 1));
    elements.nextPageBtn?.addEventListener('click', () => goToPage(currentPage + 1));
    elements.lastPageBtn?.addEventListener('click', () => goToPage(Math.ceil(totalRecords / recordsPerPage)));
    
    // Select all
    elements.selectAll?.addEventListener('change', handleSelectAll);
    
    // Export
    elements.exportBtn?.addEventListener('click', exportUsers);
    
    // Fechar modal ao clicar fora
    elements.userModal?.addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
    
    elements.confirmationModal?.addEventListener('click', function(e) {
        if (e.target === this) closeConfirmationModal();
    });
    
    // Fechar modal com ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
            closeConfirmationModal();
        }
    });
}

// Inicializar tabs
function initializeTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            // Remove active class from all tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            document.getElementById(targetTab + '-tab').classList.add('active');
        });
    });
}

// Inicializar sistema de permissões
function initializePermissions() {
    // Parent/child checkbox relationships
    const parentCheckboxes = document.querySelectorAll('.parent-checkbox');
    const childCheckboxes = document.querySelectorAll('.child-checkbox');
    
    parentCheckboxes.forEach(parent => {
        parent.addEventListener('change', function() {
            const parentId = this.id;
            const children = document.querySelectorAll(`[data-parent="${parentId}"]`);
            
            children.forEach(child => {
                child.checked = this.checked;
            });
        });
    });
    
    childCheckboxes.forEach(child => {
        child.addEventListener('change', function() {
            const parentId = this.dataset.parent;
            const parent = document.getElementById(parentId);
            const siblings = document.querySelectorAll(`[data-parent="${parentId}"]`);
            
            if (parent) {
                const checkedSiblings = Array.from(siblings).filter(s => s.checked);
                parent.checked = checkedSiblings.length === siblings.length;
                parent.indeterminate = checkedSiblings.length > 0 && checkedSiblings.length < siblings.length;
            }
        });
    });
    
    // Preset buttons
    const presetBtns = document.querySelectorAll('.preset-btn');
    presetBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const preset = this.dataset.preset;
            applyPermissionPreset(preset);
        });
    });
}

// Aplicar preset de permissões
function applyPermissionPreset(presetName) {
    const preset = permissionPresets[presetName];
    if (!preset) return;
    
    // Limpar todas as permissões
    const allCheckboxes = document.querySelectorAll('.permission-checkbox');
    allCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
        checkbox.indeterminate = false;
    });
    
    // Aplicar permissões do preset
    Object.keys(preset).forEach(permission => {
        const checkbox = document.getElementById(`perm-${permission}`);
        if (checkbox && preset[permission]) {
            checkbox.checked = true;
        }
    });
    
    // Atualizar estado dos parent checkboxes
    const parentCheckboxes = document.querySelectorAll('.parent-checkbox');
    parentCheckboxes.forEach(parent => {
        const parentId = parent.id;
        const children = document.querySelectorAll(`[data-parent="${parentId}"]`);
        const checkedChildren = Array.from(children).filter(c => c.checked);
        
        parent.checked = checkedChildren.length === children.length;
        parent.indeterminate = checkedChildren.length > 0 && checkedChildren.length < children.length;
    });
}

// Sidebar functions
function setupSidebar() {
    const menuItems = document.querySelectorAll('.menu-item.has-submenu');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const submenuType = this.dataset.submenu;
            
            if (submenuType === 'cadastro') {
                toggleSubmenu();
            }
        });
    });
}

function toggleSidebar() {
    elements.sidebar?.classList.toggle('active');
    elements.sidebarOverlay?.classList.toggle('active');
}

function closeSidebar() {
    elements.sidebar?.classList.remove('active');
    elements.sidebarOverlay?.classList.remove('active');
}

function toggleSubmenu() {
    elements.submenuPanel?.classList.toggle('active');
}

function closeSubmenu() {
    elements.submenuPanel?.classList.remove('active');
}

// Modal functions
function openNewUserModal() {
    currentEditingId = null;
    elements.modalTitle.textContent = 'Novo Usuário';
    elements.userForm.reset();
    clearPermissions();
    elements.userModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function openEditUserModal(user) {
    currentEditingId = user.id;
    elements.modalTitle.textContent = 'Editar Usuário';
    
    // Preencher formulário
    document.getElementById('user-id').value = user.id;
    document.getElementById('user-username').value = user.username;
    document.getElementById('user-name').value = user.name;
    document.getElementById('user-email').value = user.email;
    document.getElementById('user-cpf').value = user.cpf || '';
    document.getElementById('user-role').value = user.role;
    document.getElementById('user-status').value = user.status;
    
    // Limpar campos de senha para edição
    document.getElementById('user-password').value = '';
    document.getElementById('user-confirm-password').value = '';
    document.getElementById('user-password').removeAttribute('required');
    document.getElementById('user-confirm-password').removeAttribute('required');
    
    // Carregar permissões
    loadUserPermissions(user.permissions);
    
    elements.userModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    elements.userModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    elements.userForm.reset();
    currentEditingId = null;
    
    // Restaurar required nos campos de senha
    document.getElementById('user-password').setAttribute('required', '');
    document.getElementById('user-confirm-password').setAttribute('required', '');
}

function closeConfirmationModal() {
    elements.confirmationModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Limpar permissões
function clearPermissions() {
    const checkboxes = document.querySelectorAll('.permission-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
        checkbox.indeterminate = false;
    });
}

// Carregar permissões do usuário
function loadUserPermissions(permissions) {
    clearPermissions();
    
    if (permissions && typeof permissions === 'object') {
        Object.keys(permissions).forEach(permission => {
            const checkbox = document.getElementById(`perm-${permission}`);
            if (checkbox && permissions[permission]) {
                checkbox.checked = true;
            }
        });
        
        // Atualizar parent checkboxes
        const parentCheckboxes = document.querySelectorAll('.parent-checkbox');
        parentCheckboxes.forEach(parent => {
            const parentId = parent.id;
            const children = document.querySelectorAll(`[data-parent="${parentId}"]`);
            const checkedChildren = Array.from(children).filter(c => c.checked);
            
            parent.checked = checkedChildren.length === children.length;
            parent.indeterminate = checkedChildren.length > 0 && checkedChildren.length < children.length;
        });
    }
}

// Coletar permissões selecionadas
function getSelectedPermissions() {
    const permissions = {};
    const checkboxes = document.querySelectorAll('.permission-checkbox:checked');
    
    checkboxes.forEach(checkbox => {
        const permission = checkbox.id.replace('perm-', '');
        permissions[permission] = true;
    });
    
    return permissions;
}

// Form handling
function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(elements.userForm);
    const password = document.getElementById('user-password').value;
    const confirmPassword = document.getElementById('user-confirm-password').value;
    
    // Validar senhas
    if (password !== confirmPassword) {
        showToast('As senhas não coincidem!', 'error');
        return;
    }
    
    // Validar senha apenas para novos usuários
    if (!currentEditingId && password.length < 6) {
        showToast('A senha deve ter pelo menos 6 caracteres!', 'error');
        return;
    }
    
    const userData = {
        username: document.getElementById('user-username').value,
        name: document.getElementById('user-name').value,
        email: document.getElementById('user-email').value,
        cpf: document.getElementById('user-cpf').value,
        role: document.getElementById('user-role').value,
        status: document.getElementById('user-status').value,
        permissions: getSelectedPermissions()
    };
    
    // Adicionar senha apenas se preenchida
    if (password) {
        userData.password = password;
    }
    
    if (currentEditingId) {
        updateUser(currentEditingId, userData);
    } else {
        createUser(userData);
    }
}

// CRUD Operations
async function loadUsers() {
    try {
        const searchTerm = elements.searchInput?.value || '';
        const params = new URLSearchParams({
            page: currentPage,
            limit: recordsPerPage,
            search: searchTerm,
            sort_by: sortColumn,
            sort_order: sortDirection
        });

        const response = await fetch(`api/users.php?${params}`);
        const data = await response.json();

        if (response.ok) {
            users = data.users || [];
            totalRecords = data.pagination?.total_records || 0;
            renderTable();
            updatePagination();
        } else {
            throw new Error(data.error || 'Erro ao carregar usuários');
        }
    } catch (error) {
        console.error('Erro ao carregar usuários:', error);
        showToast('Erro ao carregar usuários', 'error');
        
        // Fallback para dados de demonstração
        users = [
            {
                id: 1,
                username: 'admin',
                name: 'Administrador',
                email: 'admin@sistema.com',
                role: 'administrador',
                status: 'Ativo',
                last_login: '2024-01-15 10:30:00',
                permissions: permissionPresets.administrador
            },
            {
                id: 2,
                username: 'vendedor1',
                name: 'João Silva',
                email: 'joao@sistema.com',
                role: 'vendedor',
                status: 'Ativo',
                last_login: '2024-01-14 16:45:00',
                permissions: permissionPresets.vendedor
            }
        ];
        
        totalRecords = users.length;
        renderTable();
        updatePagination();
    }
}

async function createUser(userData) {
    try {
        const response = await fetch('api/users.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (response.ok) {
            loadUsers(); // Recarregar lista
            closeModal();
            showToast('Usuário criado com sucesso!');
        } else {
            throw new Error(data.error || 'Erro ao criar usuário');
        }
    } catch (error) {
        console.error('Erro ao criar usuário:', error);
        showToast(error.message || 'Erro ao criar usuário', 'error');
    }
}

async function updateUser(id, userData) {
    try {
        const response = await fetch(`api/users.php?id=${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (response.ok) {
            loadUsers(); // Recarregar lista
            closeModal();
            showToast('Usuário atualizado com sucesso!');
        } else {
            throw new Error(data.error || 'Erro ao atualizar usuário');
        }
    } catch (error) {
        console.error('Erro ao atualizar usuário:', error);
        showToast(error.message || 'Erro ao atualizar usuário', 'error');
    }
}

async function deleteUser(id) {
    try {
        const response = await fetch(`api/users.php?id=${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (response.ok) {
            loadUsers(); // Recarregar lista
            closeConfirmationModal();
            showToast('Usuário excluído com sucesso!');
        } else {
            throw new Error(data.error || 'Erro ao excluir usuário');
        }
    } catch (error) {
        console.error('Erro ao excluir usuário:', error);
        showToast(error.message || 'Erro ao excluir usuário', 'error');
    }
}

// Table rendering
function renderTable() {
    if (!elements.usersTableBody) return;
    
    const filteredUsers = getFilteredUsers();
    const paginatedUsers = getPaginatedUsers(filteredUsers);
    
    elements.usersTableBody.innerHTML = '';
    
    paginatedUsers.forEach(user => {
        const row = createUserRow(user);
        elements.usersTableBody.appendChild(row);
    });
    
    updatePaginationInfo(filteredUsers.length);
}

function createUserRow(user) {
    const row = document.createElement('tr');
    
    const statusClass = `status-${user.status.toLowerCase().replace(' ', '-')}`;
    const lastLogin = user.last_login ? new Date(user.last_login).toLocaleString('pt-BR') : 'Nunca';
    
    row.innerHTML = `
        <td>
            <input type="checkbox" class="row-checkbox" value="${user.id}">
        </td>
        <td>${user.id}</td>
        <td>${user.username}</td>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td><span class="role-badge">${getRoleDisplayName(user.role)}</span></td>
        <td><span class="status-badge ${statusClass}">${user.status}</span></td>
        <td>${lastLogin}</td>
        <td>
            <button class="action-btn edit" onclick="openEditUserModal(${JSON.stringify(user).replace(/"/g, '&quot;')})" title="Editar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            </button>
        </td>
        <td>
            <button class="action-btn delete" onclick="confirmDeleteUser(${user.id})" title="Excluir">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3,6 5,6 21,6"></polyline>
                    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                </svg>
            </button>
        </td>
    `;
    
    return row;
}

function getRoleDisplayName(role) {
    const roleNames = {
        'administrador': 'Administrador',
        'vendedor': 'Vendedor',
        'costureira': 'Costureira',
        'estoquista': 'Estoquista',
        'financeiro': 'Financeiro',
        'gerente': 'Gerente'
    };
    
    return roleNames[role] || role;
}

// Search and filtering
function handleSearch() {
    currentPage = 1;
    renderTable();
    updatePagination();
}

function getFilteredUsers() {
    const searchTerm = elements.searchInput?.value.toLowerCase() || '';
    
    if (!searchTerm) return users;
    
    return users.filter(user => 
        user.username.toLowerCase().includes(searchTerm) ||
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.role.toLowerCase().includes(searchTerm) ||
        user.status.toLowerCase().includes(searchTerm)
    );
}

// Pagination
function getPaginatedUsers(filteredUsers) {
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return filteredUsers.slice(startIndex, endIndex);
}

function handleRecordsPerPageChange() {
    recordsPerPage = parseInt(elements.recordsPerPageSelect.value);
    currentPage = 1;
    renderTable();
    updatePagination();
}

function goToPage(page) {
    const maxPage = Math.ceil(totalRecords / recordsPerPage);
    if (page >= 1 && page <= maxPage) {
        currentPage = page;
        renderTable();
        updatePagination();
    }
}

function updatePagination() {
    const filteredUsers = getFilteredUsers();
    const totalPages = Math.ceil(filteredUsers.length / recordsPerPage);
    
    // Update pagination info
    updatePaginationInfo(filteredUsers.length);
    
    // Update pagination buttons
    elements.firstPageBtn.disabled = currentPage === 1;
    elements.prevPageBtn.disabled = currentPage === 1;
    elements.nextPageBtn.disabled = currentPage === totalPages || totalPages === 0;
    elements.lastPageBtn.disabled = currentPage === totalPages || totalPages === 0;
    
    // Update page numbers
    updatePageNumbers(totalPages);
}

function updatePaginationInfo(filteredCount) {
    const startRecord = filteredCount === 0 ? 0 : (currentPage - 1) * recordsPerPage + 1;
    const endRecord = Math.min(currentPage * recordsPerPage, filteredCount);
    
    elements.paginationInfo.textContent = `Mostrando ${startRecord} a ${endRecord} de ${filteredCount} registros`;
}

function updatePageNumbers(totalPages) {
    elements.pageNumbers.innerHTML = '';
    
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `page-number ${i === currentPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => goToPage(i));
        elements.pageNumbers.appendChild(pageBtn);
    }
}

// Delete confirmation
function confirmDeleteUser(id) {
    currentEditingId = id;
    elements.confirmationModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function confirmDelete() {
    if (currentEditingId) {
        deleteUser(currentEditingId);
    }
}

// Select all functionality
function handleSelectAll() {
    const checkboxes = document.querySelectorAll('.row-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = elements.selectAll.checked;
    });
}

// Export functionality
function exportUsers() {
    const csvContent = generateCSV();
    downloadCSV(csvContent, 'usuarios.csv');
    showToast('Dados exportados com sucesso!');
}

function generateCSV() {
    const headers = ['ID', 'Usuário', 'Nome', 'E-mail', 'Função', 'Status', 'Último Login'];
    const rows = users.map(user => [
        user.id,
        user.username,
        user.name,
        user.email,
        getRoleDisplayName(user.role),
        user.status,
        user.last_login ? new Date(user.last_login).toLocaleString('pt-BR') : 'Nunca'
    ]);
    
    const csvContent = [headers, ...rows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
    
    return csvContent;
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Toast notifications
function showToast(message, type = 'success') {
    elements.toast.className = `toast ${type}`;
    elements.toastMessage.textContent = message;
    elements.toast.classList.add('show');
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

// Setup CPF mask
function setupCPFMask() {
    const cpfInput = document.getElementById('user-cpf');
    if (cpfInput) {
        cpfInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length <= 11) {
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            }
            
            e.target.value = value;
        });
        
        cpfInput.addEventListener('keypress', function(e) {
            // Permitir apenas números, backspace, delete, tab, escape, enter
            if (!/[\d]/.test(e.key) && 
                !['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }
        });
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Aplicar permissões específicas para gerenciamento de usuários
function applyUserManagementPermissions() {
    if (window.permissionManager && window.permissionManager.initialized) {
        // Verificar se tem permissão para acessar usuários
        if (!window.permissionManager.hasPermission('usuarios')) {
            window.permissionManager.redirectToUnauthorized();
            return;
        }
        
        // Aplicar permissões nos botões e elementos
        const newUserBtn = document.getElementById('new-user-btn');
        const exportBtn = document.getElementById('export-btn');
        
        if (newUserBtn && !window.permissionManager.hasPermission('usuarios')) {
            newUserBtn.disabled = true;
            newUserBtn.title = 'Você não tem permissão para criar usuários';
        }
        
        if (exportBtn && !window.permissionManager.hasPermission('usuarios')) {
            exportBtn.disabled = true;
            exportBtn.title = 'Você não tem permissão para exportar dados';
        }
    }
}

// Verificar permissão antes de executar ações
function checkPermissionBeforeAction(action, permission = 'usuarios') {
    if (window.permissionManager && !window.permissionManager.hasPermission(permission)) {
        showToast('Você não tem permissão para realizar esta ação', 'error');
        return false;
    }
    return true;
}

// Sobrescrever funções para incluir verificação de permissões
const originalOpenNewUserModal = openNewUserModal;
openNewUserModal = function() {
    if (checkPermissionBeforeAction('create')) {
        originalOpenNewUserModal();
    }
}

const originalExportUsers = exportUsers;
exportUsers = function() {
    if (checkPermissionBeforeAction('export')) {
        originalExportUsers();
    }
}

// Expose functions globally for onclick handlers
window.openEditUserModal = openEditUserModal;
window.confirmDeleteUser = confirmDeleteUser;
window.openNewUserModal = openNewUserModal;
window.exportUsers = exportUsers;