// Sistema Integrado de Gerenciamento de Clientes

// Dados iniciais para clientes
const initialClients = [
    {
        id: 1,
        name: 'João Silva',
        email: 'joao.silva@email.com',
        phone: '(11) 99999-9999',
        cpf_cnpj: '123.456.789-00',
        address: 'Rua das Flores, 123 - São Paulo, SP',
        registration_date: '2023-01-15',
        status: 'Ativo'
    },
    {
        id: 2,
        name: 'Maria Santos',
        email: 'maria.santos@email.com',
        phone: '(11) 88888-8888',
        cpf_cnpj: '987.654.321-00',
        address: 'Av. Paulista, 456 - São Paulo, SP',
        registration_date: '2023-02-20',
        status: 'Ativo'
    },
    {
        id: 3,
        name: 'Pedro Oliveira Ltda',
        email: 'contato@pedrooliveira.com.br',
        phone: '(11) 77777-7777',
        cpf_cnpj: '12.345.678/0001-90',
        address: 'Rua do Comércio, 789 - São Paulo, SP',
        registration_date: '2022-11-10',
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

// Utilitário para formatar CPF/CNPJ
function formatCpfCnpj(value) {
    if (!value) return '';
    const cleanValue = value.replace(/\D/g, '');

    if (cleanValue.length <= 11) {
        // CPF
        return cleanValue.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    } else {
        // CNPJ
        return cleanValue.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
}

// Classe principal para gerenciar clientes
class ClientManager {
    constructor() {
        this.clients = [];
        this.selectedClient = null;
        this.sortColumn = 'id';
        this.sortDirection = 'asc';
        this.selectedClients = new Set();
        this.isLoading = false;

        // Configurações de paginação
        this.currentPage = 1;
        this.recordsPerPage = 25;
        this.totalRecords = 0;
        this.totalPages = 0;
    }

    // Carregar clientes do backend
    async loadClients(searchTerm = '') {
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

            const response = await fetch(`./api/clients.php?${params}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                this.clients = data.clients || [];

                // Atualizar informações de paginação do backend
                if (data.pagination) {
                    this.currentPage = data.pagination.currentPage;
                    this.totalRecords = data.pagination.totalRecords;
                    this.totalPages = data.pagination.totalPages;
                    this.recordsPerPage = data.pagination.recordsPerPage;
                }
            } else {
                console.error('Erro ao carregar clientes:', data.message);
                // Usar dados iniciais em caso de erro
                this.clients = initialClients;
                this.totalRecords = initialClients.length;
                this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            }
        } catch (error) {
            console.error('Erro na comunicação com o servidor:', error);
            // Usar dados iniciais em caso de erro
            this.clients = initialClients;
            this.totalRecords = initialClients.length;
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
        } finally {
            this.isLoading = false;
        }
    }

    // Obter todos os clientes (com filtro e ordenação)
    getAllClients(searchTerm = '') {
        let filtered = [...this.clients];

        // Filtrar clientes se termo de busca for fornecido
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(client =>
                client.id.toString().includes(term) ||
                client.name.toLowerCase().includes(term) ||
                client.email.toLowerCase().includes(term) ||
                client.cpf_cnpj.toLowerCase().includes(term) ||
                client.phone.toLowerCase().includes(term) ||
                client.address.toLowerCase().includes(term)
            );
        }

        // Ordenar clientes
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

    // Obter clientes paginados (agora retorna os dados já carregados do backend)
    getPaginatedClients(searchTerm = '') {
        // Como a paginação é feita no backend, apenas retornamos os clientes já carregados
        return this.clients;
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

    // Adicionar novo cliente
    async addClient(clientData) {
        try {
            const formData = new FormData();
            formData.append('action', 'create');

            // Adicionar todos os campos do cliente
            Object.keys(clientData).forEach(key => {
                formData.append(key, clientData[key]);
            });

            const response = await fetch('./api/clients.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de clientes
                await this.loadClients();
                return data.client;
            } else {
                throw new Error(data.message || 'Erro ao adicionar cliente');
            }
        } catch (error) {
            console.error('Erro ao adicionar cliente:', error);
            throw error;
        }
    }

    // Atualizar cliente existente
    async updateClient(id, clientData) {
        try {
            const formData = new FormData();
            formData.append('action', 'update');
            formData.append('id', id);

            // Adicionar todos os campos do cliente
            Object.keys(clientData).forEach(key => {
                formData.append(key, clientData[key]);
            });

            const response = await fetch('./api/clients.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de clientes
                await this.loadClients();
                return data.client;
            } else {
                throw new Error(data.message || 'Erro ao atualizar cliente');
            }
        } catch (error) {
            console.error('Erro ao atualizar cliente:', error);
            throw error;
        }
    }

    // Excluir cliente
    async deleteClient(id) {
        try {
            const formData = new FormData();
            formData.append('action', 'delete');
            formData.append('id', id);

            const response = await fetch('./api/clients.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de clientes
                await this.loadClients();
                return true;
            } else {
                throw new Error(data.message || 'Erro ao excluir cliente');
            }
        } catch (error) {
            console.error('Erro ao excluir cliente:', error);
            throw error;
        }
    }

    // Obter cliente por ID
    getClientById(id) {
        return this.clients.find(c => c.id == id);
    }

    // Alternar seleção de cliente
    toggleClientSelection(id) {
        if (this.selectedClients.has(id)) {
            this.selectedClients.delete(id);
        } else {
            this.selectedClients.add(id);
        }
        return this.selectedClients.has(id);
    }

    // Alternar seleção de todos os clientes
    toggleSelectAll(clients) {
        if (this.selectedClients.size === clients.length) {
            // Desmarcar todos
            this.selectedClients.clear();
        } else {
            // Selecionar todos
            this.selectedClients = new Set(clients.map(c => c.id));
        }
        return this.selectedClients.size === clients.length;
    }

    // Verificar se cliente está selecionado
    isClientSelected(id) {
        return this.selectedClients.has(id);
    }

    // Exportar clientes para CSV
    exportToCSV() {
        // Definir colunas
        const columns = ['ID', 'Nome', 'E-mail', 'Telefone', 'CPF/CNPJ', 'Endereço', 'Data Cadastro', 'Status'];

        // Criar cabeçalho CSV
        let csvContent = columns.join(',') + '\n';

        // Adicionar linhas de dados
        this.clients.forEach(client => {
            const row = [
                client.id,
                `"${client.name.replace(/"/g, '""')}"`,
                client.email,
                client.phone,
                `"${client.cpf_cnpj.replace(/"/g, '""')}"`,
                `"${client.address.replace(/"/g, '""')}"`,
                client.registration_date,
                client.status
            ];
            csvContent += row.join(',') + '\n';
        });

        // Criar link de download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        // Criar link temporário e disparar download
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `clientes_${formatDate(new Date()).replace(/\s/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
// Classe para gerenciar a interface do usuário
class ClientUI {
        constructor(clientManager) {
            this.clientManager = clientManager;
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
            this.tableBody = document.getElementById('clients-table-body');
            this.searchInput = document.getElementById('search-input');
            this.selectAllCheckbox = document.getElementById('select-all');
            this.newClientBtn = document.getElementById('new-client-btn');
            this.exportBtn = document.getElementById('export-btn');

            // Elementos do modal
            this.clientModal = document.getElementById('client-modal');
            this.confirmationModal = document.getElementById('confirmation-modal');
            this.modalTitle = document.getElementById('modal-title');
            this.clientForm = document.getElementById('client-form');

            // Campos do formulário
            this.clientIdInput = document.getElementById('client-id');
            this.clientNameInput = document.getElementById('client-name');
            this.clientEmailInput = document.getElementById('client-email');
            this.clientPhoneInput = document.getElementById('client-phone');
            this.clientCpfCnpjInput = document.getElementById('client-cpf-cnpj');
            this.clientAddressInput = document.getElementById('client-address');
            this.clientRegistrationDateInput = document.getElementById('client-registration-date');
            this.clientStatusInput = document.getElementById('client-status');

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
                    this.clientManager.currentPage = 1; // Resetar para primeira página
                    await this.clientManager.loadClients(this.searchInput.value);
                    this.renderClients();
                });
            }

            // Ordenação da tabela
            document.querySelectorAll('th.sortable').forEach(th => {
                th.addEventListener('click', async () => {
                    const column = th.dataset.sort;

                    // Atualizar direção da ordenação
                    if (this.clientManager.sortColumn === column) {
                        this.clientManager.sortDirection =
                            this.clientManager.sortDirection === 'asc' ? 'desc' : 'asc';
                    } else {
                        this.clientManager.sortColumn = column;
                        this.clientManager.sortDirection = 'asc';
                    }

                    // Resetar para primeira página ao ordenar
                    this.clientManager.currentPage = 1;

                    // Atualizar UI
                    document.querySelectorAll('th.sortable').forEach(el => {
                        el.classList.remove('asc', 'desc');
                    });

                    th.classList.add(this.clientManager.sortDirection);

                    // Recarregar dados com nova ordenação
                    await this.clientManager.loadClients(this.searchInput?.value || '');
                    this.renderClients();
                });
            });

            // Checkbox selecionar todos
            if (this.selectAllCheckbox) {
                this.selectAllCheckbox.addEventListener('change', () => {
                    const clients = this.clientManager.getPaginatedClients(this.searchInput?.value || '');
                    this.clientManager.toggleSelectAll(clients);
                    this.renderClients();
                });
            }

            // Botão novo cliente
            if (this.newClientBtn) {
                this.newClientBtn.addEventListener('click', () => this.addClient());
            }

            // Botão exportar
            if (this.exportBtn) {
                this.exportBtn.addEventListener('click', () => {
                    this.clientManager.exportToCSV();
                    this.showToast('Dados exportados com sucesso!');
                });
            }

            // Submissão do formulário
            if (this.clientForm) {
                this.clientForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
            }

            // Botão cancelar
            if (this.cancelBtn) {
                this.cancelBtn.addEventListener('click', () => this.closeModal(this.clientModal));
            }

            // Confirmação de exclusão
            if (this.deleteConfirmBtn) {
                this.deleteConfirmBtn.addEventListener('click', () => this.deleteClient());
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
                    this.clientManager.setRecordsPerPage(e.target.value);
                    await this.clientManager.loadClients(this.searchInput?.value || '');
                    this.renderClients();
                });
            }

            // Botões de navegação
            if (this.firstPageBtn) {
                this.firstPageBtn.addEventListener('click', async () => {
                    if (this.clientManager.firstPage()) {
                        await this.clientManager.loadClients(this.searchInput?.value || '');
                        this.renderClients();
                    }
                });
            }

            if (this.prevPageBtn) {
                this.prevPageBtn.addEventListener('click', async () => {
                    if (this.clientManager.previousPage()) {
                        await this.clientManager.loadClients(this.searchInput?.value || '');
                        this.renderClients();
                    }
                });
            }

            if (this.nextPageBtn) {
                this.nextPageBtn.addEventListener('click', async () => {
                    if (this.clientManager.nextPage()) {
                        await this.clientManager.loadClients(this.searchInput?.value || '');
                        this.renderClients();
                    }
                });
            }

            if (this.lastPageBtn) {
                this.lastPageBtn.addEventListener('click', async () => {
                    if (this.clientManager.lastPage()) {
                        await this.clientManager.loadClients(this.searchInput?.value || '');
                        this.renderClients();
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
            const paginationInfo = this.clientManager.getPaginationInfo();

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
                if (this.clientManager.goToPage(pageNumber)) {
                    await this.clientManager.loadClients(this.searchInput?.value || '');
                    this.renderClients();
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

        // Renderizar clientes na tabela
        async renderClients() {
            if (!this.tableBody) return;

            // Mostrar loading se necessário
            if (this.clientManager.isLoading) {
                this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center">Carregando...</td></tr>';
                this.renderPagination();
                return;
            }

            // Usar clientes paginados
            const clients = this.clientManager.getPaginatedClients(this.searchInput?.value || '');
            this.tableBody.innerHTML = '';

            if (clients.length === 0) {
                this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center">Nenhum cliente encontrado</td></tr>';
                this.renderPagination();
                return;
            }

            clients.forEach(client => {
                const row = document.createElement('tr');

                // Checkbox
                const checkboxCell = document.createElement('td');
                checkboxCell.className = 'checkbox-column';
                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.checked = this.clientManager.isClientSelected(client.id);
                checkbox.addEventListener('change', () => {
                    this.clientManager.toggleClientSelection(client.id);
                    this.renderClients();
                });
                checkboxCell.appendChild(checkbox);
                row.appendChild(checkboxCell);

                // ID
                const idCell = document.createElement('td');
                idCell.textContent = client.id;
                row.appendChild(idCell);

                // Nome
                const nameCell = document.createElement('td');
                nameCell.textContent = client.name;
                row.appendChild(nameCell);

                // Email
                const emailCell = document.createElement('td');
                emailCell.textContent = client.email;
                row.appendChild(emailCell);

                // CPF/CNPJ
                const cpfCnpjCell = document.createElement('td');
                cpfCnpjCell.textContent = formatCpfCnpj(client.cpf_cnpj);
                row.appendChild(cpfCnpjCell);

                // Telefone
                const phoneCell = document.createElement('td');
                phoneCell.textContent = client.phone;
                row.appendChild(phoneCell);

                // Endereço
                const addressCell = document.createElement('td');
                addressCell.textContent = client.address;
                addressCell.style.maxWidth = '200px';
                addressCell.style.overflow = 'hidden';
                addressCell.style.textOverflow = 'ellipsis';
                addressCell.style.whiteSpace = 'nowrap';
                addressCell.title = client.address; // Tooltip com endereço completo
                row.appendChild(addressCell);

                // Botão Editar
                const editCell = document.createElement('td');
                const editBtn = document.createElement('button');
                editBtn.className = 'action-btn edit-btn';
                editBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            `;
                editBtn.title = 'Editar cliente';
                editBtn.addEventListener('click', () => this.editClient(client.id));
                editCell.appendChild(editBtn);
                row.appendChild(editCell);

                // Botão Excluir
                const deleteCell = document.createElement('td');
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'action-btn delete-btn';
                deleteBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3,6 5,6 21,6"></polyline>
                    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            `;
                deleteBtn.title = 'Excluir cliente';
                deleteBtn.addEventListener('click', () => this.confirmDeleteClient(client.id));
                deleteCell.appendChild(deleteBtn);
                row.appendChild(deleteCell);

                this.tableBody.appendChild(row);
            });

            // Atualizar checkbox "selecionar todos"
            if (this.selectAllCheckbox) {
                this.selectAllCheckbox.checked = clients.length > 0 && this.clientManager.selectedClients.size === clients.length;
            }

            // Renderizar paginação
            this.renderPagination();
        }

        // Adicionar novo cliente
        addClient() {
            this.selectedClient = null;
            this.modalTitle.textContent = 'Novo Cliente';
            this.clearForm();

            // Definir data atual como padrão
            if (this.clientRegistrationDateInput) {
                this.clientRegistrationDateInput.value = new Date().toISOString().split('T')[0];
            }

            this.openModal(this.clientModal);
        }

        // Editar cliente existente
        editClient(id) {
            const client = this.clientManager.getClientById(id);
            if (!client) {
                this.showToast('Cliente não encontrado', 'error');
                return;
            }

            this.selectedClient = client;
            this.modalTitle.textContent = 'Editar Cliente';
            this.populateForm(client);
            this.openModal(this.clientModal);
        }

        // Confirmar exclusão de cliente
        confirmDeleteClient(id) {
            this.selectedClient = this.clientManager.getClientById(id);
            if (!this.selectedClient) {
                this.showToast('Cliente não encontrado', 'error');
                return;
            }
            this.openModal(this.confirmationModal);
        }

        // Excluir cliente
        async deleteClient() {
            if (!this.selectedClient) return;

            try {
                await this.clientManager.deleteClient(this.selectedClient.id);
                this.showToast('Cliente excluído com sucesso!', 'success');
                this.closeModal(this.confirmationModal);
                this.renderClients();
            } catch (error) {
                this.showToast('Erro ao excluir cliente: ' + error.message, 'error');
            }
        }

        // Manipular submissão do formulário
        async handleFormSubmit(e) {
            e.preventDefault();

            const formData = {
                name: this.clientNameInput.value.trim(),
                email: this.clientEmailInput.value.trim(),
                phone: this.clientPhoneInput.value.trim(),
                cpf_cnpj: this.clientCpfCnpjInput.value.trim(),
                address: this.clientAddressInput.value.trim(),
                registration_date: this.clientRegistrationDateInput.value,
                status: this.clientStatusInput.value
            };

            try {
                if (this.selectedClient) {
                    // Atualizar cliente existente
                    await this.clientManager.updateClient(this.selectedClient.id, formData);
                    this.showToast('Cliente atualizado com sucesso!', 'success');
                } else {
                    // Criar novo cliente
                    await this.clientManager.addClient(formData);
                    this.showToast('Cliente criado com sucesso!', 'success');
                }

                this.closeModal(this.clientModal);
                this.renderClients();
            } catch (error) {
                this.showToast('Erro ao salvar cliente: ' + error.message, 'error');
            }
        }

        // Preencher formulário com dados do cliente
        populateForm(client) {
            this.clientIdInput.value = client.id;
            this.clientNameInput.value = client.name;
            this.clientEmailInput.value = client.email;
            this.clientPhoneInput.value = client.phone;
            this.clientCpfCnpjInput.value = client.cpf_cnpj;
            this.clientAddressInput.value = client.address;
            this.clientRegistrationDateInput.value = client.registration_date;
            this.clientStatusInput.value = client.status;
        }

        // Limpar formulário
        clearForm() {
            this.clientIdInput.value = 'Automático';
            this.clientNameInput.value = '';
            this.clientEmailInput.value = '';
            this.clientPhoneInput.value = '';
            this.clientCpfCnpjInput.value = '';
            this.clientAddressInput.value = '';
            this.clientRegistrationDateInput.value = '';
            this.clientStatusInput.value = 'Ativo';
        }

        // Abrir modal
        openModal(modal) {
            modal.classList.add('show');
            modal.style.display = 'flex';
        }

        // Fechar modal
        closeModal(modal) {
            modal.classList.remove('show');
            modal.style.display = 'none';
        }

        // Mostrar toast
        showToast(message, type = 'success') {
            if (!this.toast || !this.toastMessage) return;

            this.toastMessage.textContent = message;
            this.toast.className = `toast ${type}`;
            this.toast.classList.remove('hidden');

            setTimeout(() => {
                this.toast.classList.add('hidden');
            }, 3000);
        }
    }

// Inicializar aplicação quando DOM estiver carregado
document.addEventListener('DOMContentLoaded', async () => {
        const clientManager = new ClientManager();
        const clientUI = new ClientUI(clientManager);

        // Carregar clientes iniciais
        await clientManager.loadClients();
        clientUI.renderClients();
    });