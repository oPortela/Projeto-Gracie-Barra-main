// Sistema Integrado de Gerenciamento de Funcionários

// Dados iniciais para funcionários
const initialEmployees = [
    {
        id: 1,
        name: 'João Silva',
        email: 'joao.silva@graciebarra.com',
        phone: '(11) 99999-9999',
        position: 'Instrutor',
        department: 'Ensino',
        salary: 3500.00,
        hire_date: '2023-01-15',
        status: 'Ativo'
    },
    {
        id: 2,
        name: 'Maria Santos',
        email: 'maria.santos@graciebarra.com',
        phone: '(11) 88888-8888',
        position: 'Recepcionista',
        department: 'Administrativo',
        salary: 2200.00,
        hire_date: '2023-02-20',
        status: 'Ativo'
    },
    {
        id: 3,
        name: 'Pedro Oliveira',
        email: 'pedro.oliveira@graciebarra.com',
        phone: '(11) 77777-7777',
        position: 'Gerente',
        department: 'Administrativo',
        salary: 5500.00,
        hire_date: '2022-11-10',
        status: 'Ativo'
    }
];

// Utilitário para formatar data
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);

    const day = d.getDate().toString().padStart(2, '0');
    const monthNames = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const month = monthNames[d.getMonth()];
    const year = d.getFullYear();

    return `${day} ${month} ${year}`;
}

// Utilitário para formatar moeda
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Classe principal para gerenciar funcionários
class EmployeeManager {
    constructor() {
        this.employees = [];
        this.selectedEmployee = null;
        this.sortColumn = 'id';
        this.sortDirection = 'asc';
        this.selectedEmployees = new Set();
        this.isLoading = false;

        // Configurações de paginação
        this.currentPage = 1;
        this.recordsPerPage = 25;
        this.totalRecords = 0;
        this.totalPages = 0;
    }

    // Carregar funcionários do backend
    async loadEmployees(searchTerm = '') {
        try {
            this.isLoading = true;

            // Construir URL com parâmetros de paginação
            const params = new URLSearchParams({
                action: 'list',
                page: this.currentPage,
                limit: this.recordsPerPage,
                sort: this.sortColumn,
                direction: this.sortDirection
            });

            if (searchTerm) {
                params.append('search', searchTerm);
            }

            const response = await fetch(`./api/employees.php?${params}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                this.employees = data.employees || [];

                // Atualizar informações de paginação do backend
                if (data.pagination) {
                    this.currentPage = data.pagination.currentPage;
                    this.totalRecords = data.pagination.totalRecords;
                    this.totalPages = data.pagination.totalPages;
                    this.recordsPerPage = data.pagination.recordsPerPage;
                }
            } else {
                console.error('Erro ao carregar funcionários:', data.message);
                // Usar dados iniciais em caso de erro
                this.employees = initialEmployees;
                this.totalRecords = initialEmployees.length;
                this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            }
        } catch (error) {
            console.error('Erro na comunicação com o servidor:', error);
            // Usar dados iniciais em caso de erro
            this.employees = initialEmployees;
            this.totalRecords = initialEmployees.length;
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
        } finally {
            this.isLoading = false;
        }
    }

    // Obter todos os funcionários (com filtro e ordenação)
    getAllEmployees(searchTerm = '') {
        let filtered = [...this.employees];

        // Filtrar funcionários se termo de busca for fornecido
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(employee =>
                employee.id.toString().includes(term) ||
                employee.name.toLowerCase().includes(term) ||
                employee.email.toLowerCase().includes(term) ||
                employee.position.toLowerCase().includes(term) ||
                employee.department.toLowerCase().includes(term)
            );
        }

        // Ordenar funcionários
        filtered.sort((a, b) => {
            const aValue = a[this.sortColumn];
            const bValue = b[this.sortColumn];

            if (typeof aValue === 'string') {
                return this.sortDirection === 'asc'
                    ? aValue.localeCompare(bValue)
                    : bValue.localeCompare(aValue);
            } else {
                return this.sortDirection === 'asc'
                    ? aValue - bValue
                    : bValue - aValue;
            }
        });

        return filtered;
    }

    // Obter funcionários paginados (agora retorna os dados já carregados do backend)
    getPaginatedEmployees(searchTerm = '') {
        // Como a paginação é feita no backend, apenas retornamos os funcionários já carregados
        return this.employees;
    }

    // Definir registros por página
    setRecordsPerPage(count) {
        this.recordsPerPage = parseInt(count);
        this.currentPage = 1; // Resetar para primeira página
    }

    // Ir para página específica
    goToPage(page) {
        const pageNum = parseInt(page);
        if (pageNum >= 1 && pageNum <= this.totalPages) {
            this.currentPage = pageNum;
            return true;
        }
        return false;
    }

    // Ir para próxima página
    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            return true;
        }
        return false;
    }

    // Ir para página anterior
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            return true;
        }
        return false;
    }

    // Ir para primeira página
    firstPage() {
        if (this.currentPage > 1) {
            this.currentPage = 1;
            return true;
        }
        return false;
    }

    // Ir para última página
    lastPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage = this.totalPages;
            return true;
        }
        return false;
    }

    // Obter informações da paginação
    getPaginationInfo() {
        const startRecord = this.totalRecords === 0 ? 0 : (this.currentPage - 1) * this.recordsPerPage + 1;
        const endRecord = Math.min(this.currentPage * this.recordsPerPage, this.totalRecords);

        return {
            currentPage: this.currentPage,
            totalPages: this.totalPages,
            recordsPerPage: this.recordsPerPage,
            totalRecords: this.totalRecords,
            startRecord,
            endRecord
        };
    }

    // Adicionar novo funcionário
    async addEmployee(employeeData) {
        try {
            const formData = new FormData();
            formData.append('action', 'create');

            // Adicionar todos os campos do funcionário
            Object.keys(employeeData).forEach(key => {
                formData.append(key, employeeData[key]);
            });

            const response = await fetch('./api/employees.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de funcionários
                await this.loadEmployees();
                return data.employee;
            } else {
                throw new Error(data.message || 'Erro ao adicionar funcionário');
            }
        } catch (error) {
            console.error('Erro ao adicionar funcionário:', error);
            throw error;
        }
    }

    // Atualizar funcionário existente
    async updateEmployee(id, employeeData) {
        try {
            const formData = new FormData();
            formData.append('action', 'update');
            formData.append('id', id);

            // Adicionar todos os campos do funcionário
            Object.keys(employeeData).forEach(key => {
                formData.append(key, employeeData[key]);
            });

            const response = await fetch('./api/employees.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de funcionários
                await this.loadEmployees();
                return data.employee;
            } else {
                throw new Error(data.message || 'Erro ao atualizar funcionário');
            }
        } catch (error) {
            console.error('Erro ao atualizar funcionário:', error);
            throw error;
        }
    }

    // Excluir funcionário
    async deleteEmployee(id) {
        try {
            const formData = new FormData();
            formData.append('action', 'delete');
            formData.append('id', id);

            const response = await fetch('./api/employees.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de funcionários
                await this.loadEmployees();
                return true;
            } else {
                throw new Error(data.message || 'Erro ao excluir funcionário');
            }
        } catch (error) {
            console.error('Erro ao excluir funcionário:', error);
            throw error;
        }
    }

    // Obter funcionário por ID
    getEmployeeById(id) {
        return this.employees.find(e => e.id == id);
    }

    // Alternar seleção de funcionário
    toggleEmployeeSelection(id) {
        if (this.selectedEmployees.has(id)) {
            this.selectedEmployees.delete(id);
        } else {
            this.selectedEmployees.add(id);
        }
        return this.selectedEmployees.has(id);
    }

    // Alternar seleção de todos os funcionários
    toggleSelectAll(employees) {
        if (this.selectedEmployees.size === employees.length) {
            // Desmarcar todos
            this.selectedEmployees.clear();
        } else {
            // Selecionar todos
            this.selectedEmployees = new Set(employees.map(e => e.id));
        }
        return this.selectedEmployees.size === employees.length;
    }

    // Verificar se funcionário está selecionado
    isEmployeeSelected(id) {
        return this.selectedEmployees.has(id);
    }

    // Exportar funcionários para CSV
    exportToCSV() {
        // Definir colunas
        const columns = ['ID', 'Nome', 'E-mail', 'Telefone', 'Cargo', 'Departamento', 'Salário', 'Data Admissão', 'Status'];

        // Criar cabeçalho CSV
        let csvContent = columns.join(',') + '\n';

        // Adicionar linhas de dados
        this.employees.forEach(employee => {
            const row = [
                employee.id,
                `"${employee.name.replace(/"/g, '""')}"`,
                employee.email,
                employee.phone,
                `"${employee.position.replace(/"/g, '""')}"`,
                `"${employee.department.replace(/"/g, '""')}"`,
                employee.salary,
                employee.hire_date,
                employee.status
            ];
            csvContent += row.join(',') + '\n';
        });

        // Criar link de download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        // Criar link temporário e disparar download
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `funcionarios_${formatDate(new Date()).replace(/\s/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Classe para gerenciar a interface do usuário
class EmployeeUI {
    constructor(employeeManager) {
        this.employeeManager = employeeManager;
        this.initializeElements();
        this.setupEventListeners();
        this.setupSidebarFunctionality();

        this.currentPage = 1;
        this.rowsPerPage = 5;
        this.paginationContainer = document.getElementById('pagination-controls');
    }

    // Inicializar elementos DOM
    initializeElements() {
        // Elementos da tabela
        this.tableBody = document.getElementById('employees-table-body');
        this.searchInput = document.getElementById('search-input');
        this.selectAllCheckbox = document.getElementById('select-all');
        this.newEmployeeBtn = document.getElementById('new-employee-btn');
        this.exportBtn = document.getElementById('export-btn');

        // Elementos do modal
        this.employeeModal = document.getElementById('employee-modal');
        this.confirmationModal = document.getElementById('confirmation-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.employeeForm = document.getElementById('employee-form');

        // Campos do formulário
        this.employeeIdInput = document.getElementById('employee-id');
        this.employeeNameInput = document.getElementById('employee-name');
        this.employeeEmailInput = document.getElementById('employee-email');
        this.employeePhoneInput = document.getElementById('employee-phone');
        this.employeePositionInput = document.getElementById('employee-position');
        this.employeeDepartmentInput = document.getElementById('employee-department');
        this.employeeSalaryInput = document.getElementById('employee-salary');
        this.employeeHireDateInput = document.getElementById('employee-hire-date');
        this.employeeStatusInput = document.getElementById('employee-status');

        // Botões
        this.cancelBtn = document.getElementById('cancel-btn');
        this.deleteConfirmBtn = document.getElementById('confirm-delete-btn');
        this.cancelDeleteBtn = document.getElementById('cancel-delete-btn');

        // Toast
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toast-message');

        // Elementos da sidebar
        this.sidebarToggle = document.getElementById('sidebar-toggle');
        this.sidebar = document.getElementById('sidebar');
        this.overlay = document.getElementById('sidebar-overlay');
        this.submenuPanel = document.getElementById('submenu-panel');
        this.submenuClose = document.getElementById('submenu-close');
        this.submenuTitle = document.getElementById('submenu-title');

        // Elementos de paginação
        this.paginationInfo = document.getElementById('pagination-info');
        this.recordsPerPageSelect = document.getElementById('records-per-page');
        this.firstPageBtn = document.getElementById('first-page');
        this.prevPageBtn = document.getElementById('prev-page');
        this.nextPageBtn = document.getElementById('next-page');
        this.lastPageBtn = document.getElementById('last-page');
        this.pageNumbers = document.getElementById('page-numbers');
    }

    // Configurar event listeners
    setupEventListeners() {
        // Funcionalidade de busca
        if (this.searchInput) {
            this.searchInput.addEventListener('input', async () => {
                this.employeeManager.currentPage = 1; // Resetar para primeira página
                await this.employeeManager.loadEmployees(this.searchInput.value);
                this.renderEmployees();
            });
        }

        // Ordenação da tabela
        document.querySelectorAll('th.sortable').forEach(th => {
            th.addEventListener('click', async () => {
                const column = th.dataset.sort;

                // Atualizar direção da ordenação
                if (this.employeeManager.sortColumn === column) {
                    this.employeeManager.sortDirection =
                        this.employeeManager.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    this.employeeManager.sortColumn = column;
                    this.employeeManager.sortDirection = 'asc';
                }

                // Resetar para primeira página ao ordenar
                this.employeeManager.currentPage = 1;

                // Atualizar UI
                document.querySelectorAll('th.sortable').forEach(el => {
                    el.classList.remove('asc', 'desc');
                });

                th.classList.add(this.employeeManager.sortDirection);

                // Recarregar dados com nova ordenação
                await this.employeeManager.loadEmployees(this.searchInput?.value || '');
                this.renderEmployees();
            });
        });

        // Checkbox selecionar todos
        if (this.selectAllCheckbox) {
            this.selectAllCheckbox.addEventListener('change', () => {
                const employees = this.employeeManager.getPaginatedEmployees(this.searchInput?.value || '');
                this.employeeManager.toggleSelectAll(employees);
                this.renderEmployees();
            });
        }

        // Botão novo funcionário
        if (this.newEmployeeBtn) {
            this.newEmployeeBtn.addEventListener('click', () => this.addEmployee());
        }

        // Botão exportar
        if (this.exportBtn) {
            this.exportBtn.addEventListener('click', () => {
                this.employeeManager.exportToCSV();
                this.showToast('Dados exportados com sucesso!');
            });
        }

        // Submissão do formulário
        if (this.employeeForm) {
            this.employeeForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Botão cancelar
        if (this.cancelBtn) {
            this.cancelBtn.addEventListener('click', () => this.closeModal(this.employeeModal));
        }

        // Confirmação de exclusão
        if (this.deleteConfirmBtn) {
            this.deleteConfirmBtn.addEventListener('click', () => this.deleteEmployee());
        }

        // Cancelar exclusão
        if (this.cancelDeleteBtn) {
            this.cancelDeleteBtn.addEventListener('click', () => this.closeModal(this.confirmationModal));
        }

        // Botões de fechar modal
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeModal(btn.closest('.modal'));
            });
        });

        // Fechar modais ao clicar fora
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });

        // Event listeners para paginação
        this.setupPaginationListeners();
    }

    // Configurar event listeners para paginação
    setupPaginationListeners() {
        // Seletor de registros por página
        if (this.recordsPerPageSelect) {
            this.recordsPerPageSelect.addEventListener('change', async (e) => {
                this.employeeManager.setRecordsPerPage(e.target.value);
                await this.employeeManager.loadEmployees(this.searchInput?.value || '');
                this.renderEmployees();
            });
        }

        // Botões de navegação
        if (this.firstPageBtn) {
            this.firstPageBtn.addEventListener('click', async () => {
                if (this.employeeManager.firstPage()) {
                    await this.employeeManager.loadEmployees(this.searchInput?.value || '');
                    this.renderEmployees();
                }
            });
        }

        if (this.prevPageBtn) {
            this.prevPageBtn.addEventListener('click', async () => {
                if (this.employeeManager.previousPage()) {
                    await this.employeeManager.loadEmployees(this.searchInput?.value || '');
                    this.renderEmployees();
                }
            });
        }

        if (this.nextPageBtn) {
            this.nextPageBtn.addEventListener('click', async () => {
                if (this.employeeManager.nextPage()) {
                    await this.employeeManager.loadEmployees(this.searchInput?.value || '');
                    this.renderEmployees();
                }
            });
        }

        if (this.lastPageBtn) {
            this.lastPageBtn.addEventListener('click', async () => {
                if (this.employeeManager.lastPage()) {
                    await this.employeeManager.loadEmployees(this.searchInput?.value || '');
                    this.renderEmployees();
                }
            });
        }
    }

    // Configurar funcionalidade da sidebar
    setupSidebarFunctionality() {
        // Toggle sidebar para mobile
        if (this.sidebarToggle) {
            this.sidebarToggle.addEventListener('click', () => {
                this.sidebar?.classList.toggle('open');
                this.overlay?.classList.toggle('show');
            });
        }

        if (this.overlay) {
            this.overlay.addEventListener('click', () => {
                this.sidebar?.classList.remove('open');
                this.overlay?.classList.remove('show');
                this.submenuPanel?.classList.remove('open');
            });
        }

        // Fechar submenu
        if (this.submenuClose) {
            this.submenuClose.addEventListener('click', () => {
                this.submenuPanel?.classList.remove('open');
                document.querySelectorAll('.menu-item.has-submenu').forEach(item => {
                    item.classList.remove('active');
                });
            });
        }

        // Event listeners para itens do menu
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const submenuType = item.getAttribute('data-submenu');

                if (submenuType && item.classList.contains('has-submenu')) {
                    e.preventDefault();

                    menuItems.forEach(menuItem => {
                        menuItem.classList.remove('active');
                    });

                    item.classList.add('active');

                    const titles = {
                        'cadastro': 'Cadastro',
                        'estoque': 'Estoque',
                        'vendas': 'Vendas'
                    };

                    this.showSubmenu(submenuType, titles[submenuType]);
                } else if (submenuType === 'dashboard') {
                    menuItems.forEach(menuItem => {
                        menuItem.classList.remove('active');
                    });
                    item.classList.add('active');
                    this.submenuPanel?.classList.remove('open');
                }
            });
        });

        // Fechar submenu ao redimensionar
        window.addEventListener('resize', () => {
            if (window.innerWidth > 1024) {
                this.sidebar?.classList.remove('open');
                this.overlay?.classList.remove('show');
            }
        });
    }

    // Mostrar submenu
    showSubmenu(submenuType, title) {
        document.querySelectorAll('.submenu-section').forEach(section => {
            section.style.display = 'none';
        });

        const targetSection = document.getElementById(`submenu-${submenuType}`);
        if (targetSection && this.submenuPanel && this.submenuTitle) {
            targetSection.style.display = 'flex';
            this.submenuTitle.textContent = title;
            this.submenuPanel.classList.add('open');
        }
    }

    // Renderizar controles de paginação
    renderPagination() {
        const paginationInfo = this.employeeManager.getPaginationInfo();

        // Atualizar informações de paginação
        if (this.paginationInfo) {
            if (paginationInfo.totalRecords === 0) {
                this.paginationInfo.textContent = 'Nenhum registro encontrado';
            } else {
                this.paginationInfo.textContent =
                    `Mostrando ${paginationInfo.startRecord} a ${paginationInfo.endRecord} de ${paginationInfo.totalRecords} registros`;
            }
        }

        // Atualizar estado dos botões
        if (this.firstPageBtn) {
            this.firstPageBtn.disabled = paginationInfo.currentPage <= 1;
        }
        if (this.prevPageBtn) {
            this.prevPageBtn.disabled = paginationInfo.currentPage <= 1;
        }
        if (this.nextPageBtn) {
            this.nextPageBtn.disabled = paginationInfo.currentPage >= paginationInfo.totalPages;
        }
        if (this.lastPageBtn) {
            this.lastPageBtn.disabled = paginationInfo.currentPage >= paginationInfo.totalPages;
        }

        // Renderizar números das páginas
        this.renderPageNumbers(paginationInfo);
    }

    // Renderizar números das páginas
    renderPageNumbers(paginationInfo) {
        if (!this.pageNumbers) return;

        this.pageNumbers.innerHTML = '';

        if (paginationInfo.totalPages <= 1) return;

        const currentPage = paginationInfo.currentPage;
        const totalPages = paginationInfo.totalPages;

        // Calcular quais páginas mostrar
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, currentPage + 2);

        // Ajustar para sempre mostrar 5 páginas quando possível
        if (endPage - startPage < 4) {
            if (startPage === 1) {
                endPage = Math.min(totalPages, startPage + 4);
            } else if (endPage === totalPages) {
                startPage = Math.max(1, endPage - 4);
            }
        }

        // Primeira página e reticências
        if (startPage > 1) {
            this.createPageButton(1);
            if (startPage > 2) {
                this.createEllipsis();
            }
        }

        // Páginas do meio
        for (let i = startPage; i <= endPage; i++) {
            this.createPageButton(i, i === currentPage);
        }

        // Reticências e última página
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                this.createEllipsis();
            }
            this.createPageButton(totalPages);
        }
    }

    // Criar botão de página
    createPageButton(pageNumber, isActive = false) {
        const button = document.createElement('button');
        button.className = `page-number ${isActive ? 'active' : ''}`;
        button.textContent = pageNumber;
        button.addEventListener('click', async () => {
            if (this.employeeManager.goToPage(pageNumber)) {
                await this.employeeManager.loadEmployees(this.searchInput?.value || '');
                this.renderEmployees();
            }
        });
        this.pageNumbers.appendChild(button);
    }

    // Criar reticências
    createEllipsis() {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'page-ellipsis';
        ellipsis.textContent = '...';
        this.pageNumbers.appendChild(ellipsis);
    }

    // Renderizar funcionários na tabela
    async renderEmployees() {
        if (!this.tableBody) return;

        // Mostrar loading se necessário
        if (this.employeeManager.isLoading) {
            this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center">Carregando...</td></tr>';
            this.renderPagination();
            return;
        }

        // Usar funcionários paginados
        const employees = this.employeeManager.getPaginatedEmployees(this.searchInput?.value || '');
        this.tableBody.innerHTML = '';

        if (employees.length === 0) {
            this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center">Nenhum funcionário encontrado</td></tr>';
            this.renderPagination();
            return;
        }

        employees.forEach(employee => {
            const row = document.createElement('tr');

            // Checkbox
            const checkboxCell = document.createElement('td');
            checkboxCell.className = 'checkbox-column';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = this.employeeManager.isEmployeeSelected(employee.id);
            checkbox.addEventListener('change', () => {
                this.employeeManager.toggleEmployeeSelection(employee.id);
                this.renderEmployees();
            });
            checkboxCell.appendChild(checkbox);
            row.appendChild(checkboxCell);

            // ID
            const idCell = document.createElement('td');
            idCell.textContent = employee.id;
            row.appendChild(idCell);

            // Nome
            const nameCell = document.createElement('td');
            nameCell.textContent = employee.name;
            row.appendChild(nameCell);

            // Email
            const emailCell = document.createElement('td');
            emailCell.textContent = employee.email;
            row.appendChild(emailCell);

            // Cargo
            const positionCell = document.createElement('td');
            positionCell.textContent = employee.position;
            row.appendChild(positionCell);

            // Departamento
            const departmentCell = document.createElement('td');
            departmentCell.textContent = employee.department;
            row.appendChild(departmentCell);

            // Salário
            const salaryCell = document.createElement('td');
            salaryCell.textContent = formatCurrency(employee.salary);
            row.appendChild(salaryCell);

            // Botão editar
            const editCell = document.createElement('td');
            const editBtn = document.createElement('button');
            editBtn.className = 'action-btn edit-btn';
            editBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            `;
            editBtn.addEventListener('click', () => this.editEmployee(employee.id));
            editCell.appendChild(editBtn);
            row.appendChild(editCell);

            // Botão excluir
            const deleteCell = document.createElement('td');
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'action-btn delete-btn';
            deleteBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            `;
            deleteBtn.addEventListener('click', () => this.confirmDeleteEmployee(employee.id));
            deleteCell.appendChild(deleteBtn);
            row.appendChild(deleteCell);

            this.tableBody.appendChild(row);
        });

        // Atualizar estado do checkbox "selecionar todos"
        if (this.selectAllCheckbox) {
            this.selectAllCheckbox.checked =
                employees.length > 0 && this.employeeManager.selectedEmployees.size === employees.length;
        }

        // Renderizar controles de paginação
        this.renderPagination();
    }

    // Adicionar funcionário
    addEmployee() {
        if (this.employeeForm) {
            this.employeeForm.reset();
        }
        if (this.employeeIdInput) {
            this.employeeIdInput.value = 'Automático';
        }
        if (this.modalTitle) {
            this.modalTitle.textContent = 'Novo Funcionário';
        }
        this.employeeManager.selectedEmployee = null;
        this.openModal(this.employeeModal);
    }

    // Editar funcionário
    editEmployee(id) {
        const employee = this.employeeManager.getEmployeeById(id);
        if (employee) {
            if (this.employeeIdInput) this.employeeIdInput.value = employee.id;
            if (this.employeeNameInput) this.employeeNameInput.value = employee.name;
            if (this.employeeEmailInput) this.employeeEmailInput.value = employee.email;
            if (this.employeePhoneInput) this.employeePhoneInput.value = employee.phone;
            if (this.employeePositionInput) this.employeePositionInput.value = employee.position;
            if (this.employeeDepartmentInput) this.employeeDepartmentInput.value = employee.department;
            if (this.employeeSalaryInput) this.employeeSalaryInput.value = employee.salary;
            if (this.employeeHireDateInput) this.employeeHireDateInput.value = employee.hire_date;
            if (this.employeeStatusInput) this.employeeStatusInput.value = employee.status;

            if (this.modalTitle) {
                this.modalTitle.textContent = 'Editar Funcionário';
            }
            this.employeeManager.selectedEmployee = id;
            this.openModal(this.employeeModal);
        }
    }

    // Confirmar exclusão de funcionário
    confirmDeleteEmployee(id) {
        this.employeeManager.selectedEmployee = id;
        this.openModal(this.confirmationModal);
    }

    // Excluir funcionário
    async deleteEmployee() {
        const id = this.employeeManager.selectedEmployee;
        if (id) {
            try {
                await this.employeeManager.deleteEmployee(id);
                this.closeModal(this.confirmationModal);
                this.renderEmployees();
                this.showToast('Funcionário excluído com sucesso!');
            } catch (error) {
                this.showToast('Erro ao excluir funcionário: ' + error.message, 'error');
            }
        }
    }

    // Manipular submissão do formulário
    async handleFormSubmit(e) {
        e.preventDefault();

        const employeeData = {
            name: this.employeeNameInput?.value.trim() || '',
            email: this.employeeEmailInput?.value.trim() || '',
            phone: this.employeePhoneInput?.value.trim() || '',
            position: this.employeePositionInput?.value.trim() || '',
            department: this.employeeDepartmentInput?.value.trim() || '',
            salary: parseFloat(this.employeeSalaryInput?.value) || 0,
            hire_date: this.employeeHireDateInput?.value || '',
            status: this.employeeStatusInput?.value || 'Ativo'
        };

        // Validação básica
        if (!employeeData.name || !employeeData.email) {
            this.showToast('Preencha todos os campos obrigatórios!', 'error');
            return;
        }

        try {
            if (this.employeeManager.selectedEmployee) {
                // Atualizar funcionário existente
                await this.employeeManager.updateEmployee(
                    this.employeeManager.selectedEmployee,
                    employeeData
                );
                this.showToast('Funcionário atualizado com sucesso!');
            } else {
                // Adicionar novo funcionário
                await this.employeeManager.addEmployee(employeeData);
                this.showToast('Funcionário adicionado com sucesso!');
            }

            this.closeModal(this.employeeModal);
            this.renderEmployees();
        } catch (error) {
            this.showToast('Erro ao salvar funcionário: ' + error.message, 'error');
        }
    }

    // Abrir modal
    openModal(modal) {
        if (modal) {
            modal.style.display = 'flex';
            setTimeout(() => { modal.classList.add('show'); }, 10);
        }
    }

    // Fechar modal
    closeModal(modal) {
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => { modal.style.display = 'none'; }, 300);
        }
    }

    // Mostrar toast
    showToast(message, type = 'success') {
        if (this.toast && this.toastMessage) {
            this.toast.className = `toast ${type}`;
            this.toastMessage.textContent = message;
            this.toast.classList.remove('hidden');

            setTimeout(() => {
                this.toast.classList.add('hidden');
            }, 3000);
        }
    }

    // Inicializar aplicação
    async init() {
        await this.employeeManager.loadEmployees();
        this.renderEmployees();
    }
}

// Inicializar quando DOM estiver carregado
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Iniciando sistema de funcionários...');

    try {
        console.log('📝 Criando EmployeeManager...');
        const employeeManager = new EmployeeManager();

        console.log('🎨 Criando EmployeeUI...');
        const employeeUI = new EmployeeUI(employeeManager);

        console.log('⚡ Inicializando sistema...');
        await employeeUI.init();

        console.log('✅ Sistema inicializado com sucesso!');

        // Tornar disponível globalmente para debug
        window.employeeManager = employeeManager;
        window.employeeUI = employeeUI;

    } catch (error) {
        console.error('❌ Erro ao inicializar sistema:', error);

        // Mostrar erro na tela
        const tableBody = document.getElementById('employees-table-body');
        if (tableBody) {
            tableBody.innerHTML = `<tr><td colspan="9" style="color: red; text-align: center;">Erro ao carregar sistema: ${error.message}</td></tr>`;
        }
    }
});