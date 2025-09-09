// Sistema de Cadastro Template Reutilizável
// Versão: 1.0
// Autor: Sistema de Gestão

// Utilitários gerais
const Utils = {
    // Formatar data
    formatDate(date) {
        if (!date) return '';
        const d = new Date(date);
        const day = d.getDate().toString().padStart(2, '0');
        const monthNames = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
        const month = monthNames[d.getMonth()];
        const year = d.getFullYear();
        return `${day} ${month} ${year}`;
    },

    // Formatar CPF/CNPJ
    formatCpfCnpj(value) {
        if (!value) return '';
        const cleanValue = value.replace(/\D/g, '');
        
        if (cleanValue.length <= 11) {
            return cleanValue.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
        } else {
            return cleanValue.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
        }
    },

    // Formatar telefone
    formatPhone(value) {
        if (!value) return '';
        const cleanValue = value.replace(/\D/g, '');
        
        if (cleanValue.length === 10) {
            return cleanValue.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
        } else if (cleanValue.length === 11) {
            return cleanValue.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        }
        return value;
    },

    // Formatar moeda
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    },

    // Validar email
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Sanitizar string para CSV
    sanitizeForCSV(value) {
        if (typeof value === 'string') {
            return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
    }
};

// Classe principal do sistema de cadastro
class CadastroSystem {
    constructor(config) {
        this.config = config;
        this.records = [];
        this.selectedRecord = null;
        this.sortColumn = config.defaultSort || 'id';
        this.sortDirection = 'asc';
        this.selectedRecords = new Set();
        this.isLoading = false;

        // Configurações de paginação
        this.currentPage = 1;
        this.recordsPerPage = 25;
        this.totalRecords = 0;
        this.totalPages = 0;

        this.initializeSystem();
    }

    // Inicializar sistema
    async initializeSystem() {
        this.setupPageConfig();
        this.initializeElements();
        this.setupEventListeners();
        this.setupSidebarFunctionality();
        this.generateTableHeader();
        this.generateFormFields();
        
        // Carregar dados iniciais
        await this.loadRecords();
        this.renderRecords();
    }

    // Configurar página específica
    setupPageConfig() {
        document.getElementById('page-title').textContent = this.config.pageTitle;
        document.getElementById('new-record-text').textContent = this.config.newRecordText;
        
        // Atualizar placeholder de busca
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.placeholder = this.config.searchPlaceholder || 'Pesquisar...';
        }
    }

    // Inicializar elementos DOM
    initializeElements() {
        // Elementos da tabela
        this.tableBody = document.getElementById('records-table-body');
        this.tableHeader = document.getElementById('table-header');
        this.searchInput = document.getElementById('search-input');
        this.selectAllCheckbox = document.getElementById('select-all');
        this.newRecordBtn = document.getElementById('new-record-btn');
        this.exportBtn = document.getElementById('export-btn');

        // Elementos do modal
        this.recordModal = document.getElementById('record-modal');
        this.confirmationModal = document.getElementById('confirmation-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.recordForm = document.getElementById('record-form');
        this.formFields = document.getElementById('form-fields');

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

    // Gerar cabeçalho da tabela
    generateTableHeader() {
        const headerRow = document.createElement('tr');
        
        // Checkbox para selecionar todos
        const checkboxHeader = document.createElement('th');
        checkboxHeader.className = 'checkbox-column';
        checkboxHeader.innerHTML = '<input type="checkbox" id="select-all">';
        headerRow.appendChild(checkboxHeader);

        // Colunas configuráveis
        this.config.columns.forEach(column => {
            const th = document.createElement('th');
            th.className = column.sortable ? 'sortable' : '';
            th.textContent = column.label;
            
            if (column.sortable) {
                th.setAttribute('data-sort', column.field);
            }
            
            headerRow.appendChild(th);
        });

        // Colunas de ação
        const editHeader = document.createElement('th');
        editHeader.textContent = 'Editar';
        headerRow.appendChild(editHeader);

        const deleteHeader = document.createElement('th');
        deleteHeader.textContent = 'Excluir';
        headerRow.appendChild(deleteHeader);

        this.tableHeader.appendChild(headerRow);

        // Reconfigurar checkbox após criação
        this.selectAllCheckbox = document.getElementById('select-all');
    }

    // Gerar campos do formulário
    generateFormFields() {
        this.formFields.innerHTML = '';

        // Campo ID (sempre readonly)
        const idGroup = document.createElement('div');
        idGroup.className = 'form-group';
        idGroup.innerHTML = `
            <label for="record-id">ID</label>
            <input type="text" id="record-id" readonly value="Automático">
        `;
        this.formFields.appendChild(idGroup);

        // Campos configuráveis
        this.config.fields.forEach(field => {
            const fieldGroup = document.createElement('div');
            fieldGroup.className = 'form-group';

            let fieldHTML = `<label for="record-${field.name}">${field.label}${field.required ? ' *' : ''}</label>`;

            switch (field.type) {
                case 'text':
                case 'email':
                case 'tel':
                case 'date':
                    fieldHTML += `<input type="${field.type}" id="record-${field.name}" ${field.required ? 'required' : ''} placeholder="${field.placeholder || ''}">`;
                    break;
                case 'textarea':
                    fieldHTML += `<textarea id="record-${field.name}" ${field.required ? 'required' : ''} placeholder="${field.placeholder || ''}" rows="${field.rows || 3}"></textarea>`;
                    break;
                case 'select':
                    fieldHTML += `<select id="record-${field.name}" ${field.required ? 'required' : ''}>`;
                    if (field.options) {
                        field.options.forEach(option => {
                            fieldHTML += `<option value="${option.value}">${option.label}</option>`;
                        });
                    }
                    fieldHTML += '</select>';
                    break;
                case 'number':
                    fieldHTML += `<input type="number" id="record-${field.name}" ${field.required ? 'required' : ''} placeholder="${field.placeholder || ''}" step="${field.step || 'any'}">`;
                    break;
            }

            fieldGroup.innerHTML = fieldHTML;
            this.formFields.appendChild(fieldGroup);
        });
    }

    // Configurar event listeners
    setupEventListeners() {
        // Funcionalidade de busca
        if (this.searchInput) {
            this.searchInput.addEventListener('input', async () => {
                this.currentPage = 1;
                await this.loadRecords(this.searchInput.value);
                this.renderRecords();
            });
        }

        // Ordenação da tabela
        document.querySelectorAll('th.sortable').forEach(th => {
            th.addEventListener('click', async () => {
                const column = th.dataset.sort;

                if (this.sortColumn === column) {
                    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    this.sortColumn = column;
                    this.sortDirection = 'asc';
                }

                this.currentPage = 1;

                document.querySelectorAll('th.sortable').forEach(el => {
                    el.classList.remove('asc', 'desc');
                });

                th.classList.add(this.sortDirection);

                await this.loadRecords(this.searchInput?.value || '');
                this.renderRecords();
            });
        });

        // Checkbox selecionar todos
        if (this.selectAllCheckbox) {
            this.selectAllCheckbox.addEventListener('change', () => {
                const records = this.getPaginatedRecords(this.searchInput?.value || '');
                this.toggleSelectAll(records);
                this.renderRecords();
            });
        }

        // Botão novo registro
        if (this.newRecordBtn) {
            this.newRecordBtn.addEventListener('click', () => this.addRecord());
        }

        // Botão exportar
        if (this.exportBtn) {
            this.exportBtn.addEventListener('click', () => {
                this.exportToCSV();
                this.showToast('Dados exportados com sucesso!');
            });
        }

        // Submissão do formulário
        if (this.recordForm) {
            this.recordForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Botões do modal
        if (this.cancelBtn) {
            this.cancelBtn.addEventListener('click', () => this.closeModal(this.recordModal));
        }

        if (this.deleteConfirmBtn) {
            this.deleteConfirmBtn.addEventListener('click', () => this.deleteRecord());
        }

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

        this.setupPaginationListeners();
    }

    // Configurar event listeners para paginação
    setupPaginationListeners() {
        if (this.recordsPerPageSelect) {
            this.recordsPerPageSelect.addEventListener('change', async (e) => {
                this.setRecordsPerPage(e.target.value);
                await this.loadRecords(this.searchInput?.value || '');
                this.renderRecords();
            });
        }

        const paginationButtons = [
            { btn: this.firstPageBtn, action: () => this.firstPage() },
            { btn: this.prevPageBtn, action: () => this.previousPage() },
            { btn: this.nextPageBtn, action: () => this.nextPage() },
            { btn: this.lastPageBtn, action: () => this.lastPage() }
        ];

        paginationButtons.forEach(({ btn, action }) => {
            if (btn) {
                btn.addEventListener('click', async () => {
                    if (action()) {
                        await this.loadRecords(this.searchInput?.value || '');
                        this.renderRecords();
                    }
                });
            }
        });
    }

    // Configurar funcionalidade da sidebar
    setupSidebarFunctionality() {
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

        if (this.submenuClose) {
            this.submenuClose.addEventListener('click', () => {
                this.submenuPanel?.classList.remove('open');
                document.querySelectorAll('.menu-item.has-submenu').forEach(item => {
                    item.classList.remove('active');
                });
            });
        }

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

    // Carregar registros do backend
    async loadRecords(searchTerm = '') {
        try {
            this.isLoading = true;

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

            const response = await fetch(`${this.config.apiEndpoint}?${params}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                this.records = data[this.config.dataKey] || [];

                if (data.pagination) {
                    this.currentPage = data.pagination.currentPage;
                    this.totalRecords = data.pagination.totalRecords;
                    this.totalPages = data.pagination.totalPages;
                    this.recordsPerPage = data.pagination.recordsPerPage;
                }
            } else {
                console.error('Erro ao carregar registros:', data.message);
                this.records = this.config.initialData || [];
                this.totalRecords = this.records.length;
                this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            }
        } catch (error) {
            console.error('Erro na comunicação com o servidor:', error);
            this.records = this.config.initialData || [];
            this.totalRecords = this.records.length;
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
        } finally {
            this.isLoading = false;
        }
    }

    // Obter registros paginados
    getPaginatedRecords(searchTerm = '') {
        return this.records;
    }

    // Métodos de paginação
    setRecordsPerPage(count) {
        this.recordsPerPage = parseInt(count);
        this.currentPage = 1;
    }

    goToPage(page) {
        const pageNum = parseInt(page);
        if (pageNum >= 1 && pageNum <= this.totalPages) {
            this.currentPage = pageNum;
            return true;
        }
        return false;
    }

    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            return true;
        }
        return false;
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            return true;
        }
        return false;
    }

    firstPage() {
        if (this.currentPage > 1) {
            this.currentPage = 1;
            return true;
        }
        return false;
    }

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

    // Adicionar novo registro
    async addRecord(recordData) {
        try {
            const formData = new FormData();
            formData.append('action', 'create');

            Object.keys(recordData).forEach(key => {
                formData.append(key, recordData[key]);
            });

            const response = await fetch(this.config.apiEndpoint, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                await this.loadRecords();
                return data[this.config.recordKey];
            } else {
                throw new Error(data.message || 'Erro ao adicionar registro');
            }
        } catch (error) {
            console.error('Erro ao adicionar registro:', error);
            throw error;
        }
    }

    // Atualizar registro existente
    async updateRecord(id, recordData) {
        try {
            const formData = new FormData();
            formData.append('action', 'update');
            formData.append('id', id);

            Object.keys(recordData).forEach(key => {
                formData.append(key, recordData[key]);
            });

            const response = await fetch(this.config.apiEndpoint, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                await this.loadRecords();
                return data[this.config.recordKey];
            } else {
                throw new Error(data.message || 'Erro ao atualizar registro');
            }
        } catch (error) {
            console.error('Erro ao atualizar registro:', error);
            throw error;
        }
    }

    // Excluir registro
    async deleteRecord() {
        if (!this.selectedRecord) return;

        try {
            const formData = new FormData();
            formData.append('action', 'delete');
            formData.append('id', this.selectedRecord.id);

            const response = await fetch(this.config.apiEndpoint, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                await this.loadRecords();
                this.showToast('Registro excluído com sucesso!', 'success');
                this.closeModal(this.confirmationModal);
                this.renderRecords();
                return true;
            } else {
                throw new Error(data.message || 'Erro ao excluir registro');
            }
        } catch (error) {
            console.error('Erro ao excluir registro:', error);
            this.showToast('Erro ao excluir registro: ' + error.message, 'error');
            throw error;
        }
    }

    // Obter registro por ID
    getRecordById(id) {
        return this.records.find(r => r.id == id);
    }

    // Alternar seleção de registro
    toggleRecordSelection(id) {
        if (this.selectedRecords.has(id)) {
            this.selectedRecords.delete(id);
        } else {
            this.selectedRecords.add(id);
        }
        return this.selectedRecords.has(id);
    }

    // Alternar seleção de todos os registros
    toggleSelectAll(records) {
        if (this.selectedRecords.size === records.length) {
            this.selectedRecords.clear();
        } else {
            this.selectedRecords = new Set(records.map(r => r.id));
        }
        return this.selectedRecords.size === records.length;
    }

    // Verificar se registro está selecionado
    isRecordSelected(id) {
        return this.selectedRecords.has(id);
    }

    // Exportar registros para CSV
    exportToCSV() {
        const columns = this.config.columns.map(col => col.label);
        let csvContent = columns.join(',') + '\n';

        this.records.forEach(record => {
            const row = this.config.columns.map(col => {
                let value = record[col.field];
                
                // Aplicar formatação se especificada
                if (col.format && typeof col.format === 'function') {
                    value = col.format(value);
                }
                
                return Utils.sanitizeForCSV(value);
            });
            csvContent += row.join(',') + '\n';
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${this.config.exportFileName}_${Utils.formatDate(new Date()).replace(/\s/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Renderizar registros na tabela
    async renderRecords() {
        if (!this.tableBody) return;

        if (this.isLoading) {
            this.tableBody.innerHTML = `<tr><td colspan="${this.config.columns.length + 3}" class="text-center">Carregando...</td></tr>`;
            this.renderPagination();
            return;
        }

        const records = this.getPaginatedRecords(this.searchInput?.value || '');
        this.tableBody.innerHTML = '';

        if (records.length === 0) {
            this.tableBody.innerHTML = `<tr><td colspan="${this.config.columns.length + 3}" class="text-center">Nenhum registro encontrado</td></tr>`;
            this.renderPagination();
            return;
        }

        records.forEach(record => {
            const row = document.createElement('tr');

            // Checkbox
            const checkboxCell = document.createElement('td');
            checkboxCell.className = 'checkbox-column';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = this.isRecordSelected(record.id);
            checkbox.addEventListener('change', () => {
                this.toggleRecordSelection(record.id);
                this.renderRecords();
            });
            checkboxCell.appendChild(checkbox);
            row.appendChild(checkboxCell);

            // Colunas de dados
            this.config.columns.forEach(column => {
                const cell = document.createElement('td');
                let value = record[column.field];

                // Aplicar formatação se especificada
                if (column.format && typeof column.format === 'function') {
                    value = column.format(value);
                }

                cell.textContent = value;

                // Aplicar estilos específicos se necessário
                if (column.maxWidth) {
                    cell.style.maxWidth = column.maxWidth;
                    cell.style.overflow = 'hidden';
                    cell.style.textOverflow = 'ellipsis';
                    cell.style.whiteSpace = 'nowrap';
                    cell.title = record[column.field]; // Tooltip
                }

                row.appendChild(cell);
            });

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
            editBtn.title = 'Editar registro';
            editBtn.addEventListener('click', () => this.editRecord(record.id));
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
            deleteBtn.title = 'Excluir registro';
            deleteBtn.addEventListener('click', () => this.confirmDeleteRecord(record.id));
            deleteCell.appendChild(deleteBtn);
            row.appendChild(deleteCell);

            this.tableBody.appendChild(row);
        });

        // Atualizar checkbox "selecionar todos"
        if (this.selectAllCheckbox) {
            this.selectAllCheckbox.checked = records.length > 0 && this.selectedRecords.size === records.length;
        }

        this.renderPagination();
    }

    // Renderizar controles de paginação
    renderPagination() {
        const paginationInfo = this.getPaginationInfo();

        if (this.paginationInfo) {
            if (paginationInfo.totalRecords === 0) {
                this.paginationInfo.textContent = 'Nenhum registro encontrado';
            } else {
                this.paginationInfo.textContent =
                    `Mostrando ${paginationInfo.startRecord} a ${paginationInfo.endRecord} de ${paginationInfo.totalRecords} registros`;
            }
        }

        // Atualizar estado dos botões
        if (this.firstPageBtn) this.firstPageBtn.disabled = paginationInfo.currentPage <= 1;
        if (this.prevPageBtn) this.prevPageBtn.disabled = paginationInfo.currentPage <= 1;
        if (this.nextPageBtn) this.nextPageBtn.disabled = paginationInfo.currentPage >= paginationInfo.totalPages;
        if (this.lastPageBtn) this.lastPageBtn.disabled = paginationInfo.currentPage >= paginationInfo.totalPages;

        this.renderPageNumbers(paginationInfo);
    }

    // Renderizar números das páginas
    renderPageNumbers(paginationInfo) {
        if (!this.pageNumbers) return;

        this.pageNumbers.innerHTML = '';

        if (paginationInfo.totalPages <= 1) return;

        const currentPage = paginationInfo.currentPage;
        const totalPages = paginationInfo.totalPages;

        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, currentPage + 2);

        if (endPage - startPage < 4) {
            if (startPage === 1) {
                endPage = Math.min(totalPages, startPage + 4);
            } else if (endPage === totalPages) {
                startPage = Math.max(1, endPage - 4);
            }
        }

        if (startPage > 1) {
            this.createPageButton(1);
            if (startPage > 2) {
                this.createEllipsis();
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            this.createPageButton(i, i === currentPage);
        }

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
            if (this.goToPage(pageNumber)) {
                await this.loadRecords(this.searchInput?.value || '');
                this.renderRecords();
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

    // Adicionar novo registro (UI)
    addRecord() {
        this.selectedRecord = null;
        this.modalTitle.textContent = this.config.newRecordText;
        this.clearForm();
        
        // Definir valores padrão se especificados
        if (this.config.defaultValues) {
            Object.keys(this.config.defaultValues).forEach(key => {
                const field = document.getElementById(`record-${key}`);
                if (field) {
                    field.value = this.config.defaultValues[key];
                }
            });
        }
        
        this.openModal(this.recordModal);
    }

    // Editar registro existente (UI)
    editRecord(id) {
        const record = this.getRecordById(id);
        if (!record) {
            this.showToast('Registro não encontrado', 'error');
            return;
        }

        this.selectedRecord = record;
        this.modalTitle.textContent = this.config.editRecordText || 'Editar Registro';
        this.populateForm(record);
        this.openModal(this.recordModal);
    }

    // Confirmar exclusão de registro
    confirmDeleteRecord(id) {
        this.selectedRecord = this.getRecordById(id);
        if (!this.selectedRecord) {
            this.showToast('Registro não encontrado', 'error');
            return;
        }
        
        const confirmationMessage = document.getElementById('confirmation-message');
        if (confirmationMessage) {
            confirmationMessage.textContent = this.config.deleteConfirmationMessage || 'Tem certeza que deseja excluir este registro?';
        }
        
        this.openModal(this.confirmationModal);
    }

    // Manipular submissão do formulário
    async handleFormSubmit(e) {
        e.preventDefault();

        const formData = {};
        
        // Coletar dados dos campos
        this.config.fields.forEach(field => {
            const fieldElement = document.getElementById(`record-${field.name}`);
            if (fieldElement) {
                formData[field.name] = fieldElement.value.trim();
            }
        });

        try {
            if (this.selectedRecord) {
                await this.updateRecord(this.selectedRecord.id, formData);
                this.showToast(this.config.updateSuccessMessage || 'Registro atualizado com sucesso!', 'success');
            } else {
                await this.addRecord(formData);
                this.showToast(this.config.createSuccessMessage || 'Registro criado com sucesso!', 'success');
            }

            this.closeModal(this.recordModal);
            this.renderRecords();
        } catch (error) {
            this.showToast('Erro ao salvar registro: ' + error.message, 'error');
        }
    }

    // Preencher formulário com dados do registro
    populateForm(record) {
        document.getElementById('record-id').value = record.id;
        
        this.config.fields.forEach(field => {
            const fieldElement = document.getElementById(`record-${field.name}`);
            if (fieldElement && record[field.name] !== undefined) {
                fieldElement.value = record[field.name];
            }
        });
    }

    // Limpar formulário
    clearForm() {
        document.getElementById('record-id').value = 'Automático';
        
        this.config.fields.forEach(field => {
            const fieldElement = document.getElementById(`record-${field.name}`);
            if (fieldElement) {
                fieldElement.value = '';
            }
        });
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