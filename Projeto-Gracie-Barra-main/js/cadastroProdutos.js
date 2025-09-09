// Sistema de Cadastro de Produtos
// Versão: 1.0

// Dados iniciais para produtos
const initialProducts = [
    {
        id: 1,
        code: '469',
        name: 'Processador Intel Core i9 9400H',
        description: 'Processador Intel Core i9 9400H de alta performance para gaming e aplicações profissionais',
        brand: 'INTEL',
        category: 'Processadores',
        unit: 'UN',
        price: 1987.45,
        cost_price: 1500.00,
        stock_quantity: 15,
        min_stock: 5,
        available_for_sale: true,
        image_url: 'https://via.placeholder.com/200x200/0066cc/ffffff?text=Intel+i9',
        barcode: '7449125368793',
        weight: 0.150,
        dimensions: '10cm x 8cm x 3cm',
        status: 'Ativo'
    },
    {
        id: 2,
        code: '471',
        name: 'Processador AMD Ryzen 7 5800X',
        description: 'Processador AMD Ryzen 7 5800X com 8 núcleos e 16 threads',
        brand: 'AMD',
        category: 'Processadores',
        unit: 'UN',
        price: 962.14,
        cost_price: 750.00,
        stock_quantity: 8,
        min_stock: 3,
        available_for_sale: true,
        image_url: 'https://via.placeholder.com/200x200/ff6600/ffffff?text=AMD+Ryzen',
        barcode: '7494125368793',
        weight: 0.120,
        dimensions: '9cm x 7cm x 2cm',
        status: 'Ativo'
    },
    {
        id: 3,
        code: '502',
        name: 'Processador Intel Core i3-13900k',
        description: 'Processador Intel Core i3 13ª geração com tecnologia avançada',
        brand: 'INTEL',
        category: 'Processadores',
        unit: 'UN',
        price: 689.99,
        cost_price: 520.00,
        stock_quantity: 12,
        min_stock: 4,
        available_for_sale: true,
        image_url: 'https://via.placeholder.com/200x200/0066cc/ffffff?text=Intel+i3',
        barcode: '7449125368793',
        weight: 0.140,
        dimensions: '10cm x 8cm x 3cm',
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

// Classe principal para gerenciar produtos
class ProductManager {
    constructor() {
        this.products = [];
        this.selectedProduct = null;
        this.sortColumn = 'id';
        this.sortDirection = 'asc';
        this.selectedProducts = new Set();
        this.isLoading = false;

        // Configurações de paginação
        this.currentPage = 1;
        this.recordsPerPage = 25;
        this.totalRecords = 0;
        this.totalPages = 0;
    }

    // Carregar produtos do backend
    async loadProducts(searchTerm = '') {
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

            const response = await fetch(`./api/products.php?${params}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                this.products = data.products || [];

                // Atualizar informações de paginação do backend
                if (data.pagination) {
                    this.currentPage = data.pagination.currentPage;
                    this.totalRecords = data.pagination.totalRecords;
                    this.totalPages = data.pagination.totalPages;
                    this.recordsPerPage = data.pagination.recordsPerPage;
                }
            } else {
                console.error('Erro ao carregar produtos:', data.message);
                // Usar dados iniciais em caso de erro
                this.products = initialProducts;
                this.totalRecords = initialProducts.length;
                this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            }
        } catch (error) {
            console.error('Erro na comunicação com o servidor:', error);
            // Usar dados iniciais em caso de erro
            this.products = initialProducts;
            this.totalRecords = initialProducts.length;
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
        } finally {
            this.isLoading = false;
        }
    }

    // Obter produtos paginados
    getPaginatedProducts(searchTerm = '') {
        return this.products;
    }

    // Definir registros por página
    setRecordsPerPage(count) {
        this.recordsPerPage = parseInt(count);
        this.currentPage = 1;
    }

    // Métodos de navegação de página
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

    // Adicionar novo produto
    async addProduct(productData) {
        try {
            const formData = new FormData();
            formData.append('action', 'create');

            // Adicionar todos os campos do produto
            Object.keys(productData).forEach(key => {
                formData.append(key, productData[key]);
            });

            const response = await fetch('./api/products.php', {
                method: 'POST',
                body: formData
            });

            const responseText = await response.text();
            console.log('Raw API response:', responseText);
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error('JSON Parse Error:', parseError);
                console.error('Response text:', responseText);
                throw new Error('Resposta inválida da API: ' + responseText.substring(0, 100));
            }

            if (data.success) {
                // Recarregar lista de produtos
                await this.loadProducts();
                return data.product;
            } else {
                throw new Error(data.message || 'Erro ao adicionar produto');
            }
        } catch (error) {
            console.error('Erro ao adicionar produto:', error);
            throw error;
        }
    }

    // Atualizar produto existente
    async updateProduct(id, productData) {
        try {
            const formData = new FormData();
            formData.append('action', 'update');
            formData.append('id', id);

            // Adicionar todos os campos do produto
            Object.keys(productData).forEach(key => {
                formData.append(key, productData[key]);
            });

            const response = await fetch('./api/products.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de produtos
                await this.loadProducts();
                return data.product;
            } else {
                throw new Error(data.message || 'Erro ao atualizar produto');
            }
        } catch (error) {
            console.error('Erro ao atualizar produto:', error);
            throw error;
        }
    }

    // Excluir produto
    async deleteProduct(id) {
        try {
            const formData = new FormData();
            formData.append('action', 'delete');
            formData.append('id', id);

            const response = await fetch('./api/products.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Recarregar lista de produtos
                await this.loadProducts();
                return true;
            } else {
                throw new Error(data.message || 'Erro ao excluir produto');
            }
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            throw error;
        }
    }

    // Obter produto por ID
    getProductById(id) {
        return this.products.find(p => p.id == id);
    }

    // Alternar seleção de produto
    toggleProductSelection(id) {
        if (this.selectedProducts.has(id)) {
            this.selectedProducts.delete(id);
        } else {
            this.selectedProducts.add(id);
        }
        return this.selectedProducts.has(id);
    }

    // Alternar seleção de todos os produtos
    toggleSelectAll(products) {
        if (this.selectedProducts.size === products.length) {
            this.selectedProducts.clear();
        } else {
            this.selectedProducts = new Set(products.map(p => p.id));
        }
        return this.selectedProducts.size === products.length;
    }

    // Verificar se produto está selecionado
    isProductSelected(id) {
        return this.selectedProducts.has(id);
    }

    // Exportar produtos para CSV
    exportToCSV() {
        const columns = ['ID', 'Código', 'Nome', 'Marca', 'Categoria', 'Preço', 'Custo', 'Estoque', 'Status'];
        let csvContent = columns.join(',') + '\n';

        this.products.forEach(product => {
            const row = [
                product.id,
                `"${product.code.replace(/"/g, '""')}"`,
                `"${product.name.replace(/"/g, '""')}"`,
                `"${product.brand?.replace(/"/g, '""') || ''}"`,
                `"${product.category?.replace(/"/g, '""') || ''}"`,
                product.price,
                product.cost_price,
                product.stock_quantity,
                product.status
            ];
            csvContent += row.join(',') + '\n';
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `produtos_${formatDate(new Date()).replace(/\s/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Classe para gerenciar a interface do usuário
class ProductUI {
    constructor(productManager) {
        this.productManager = productManager;
        this.currentTab = 'basic';
        this.selectedImageFile = null;
        this.initializeElements();
        this.setupEventListeners();
        this.setupSidebarFunctionality();
    }

    // Inicializar elementos DOM
    initializeElements() {
        // Elementos da tabela
        this.tableBody = document.getElementById('products-table-body');
        this.searchInput = document.getElementById('search-input');
        this.selectAllCheckbox = document.getElementById('select-all');
        this.newProductBtn = document.getElementById('new-product-btn');
        this.exportBtn = document.getElementById('export-btn');

        // Elementos do modal
        this.productModal = document.getElementById('product-modal');
        this.confirmationModal = document.getElementById('confirmation-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.productForm = document.getElementById('product-form');

        // Abas do formulário
        this.tabButtons = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');

        // Campos do formulário
        this.productIdInput = document.getElementById('product-id');
        this.productCodeInput = document.getElementById('product-code');
        this.productBarcodeInput = document.getElementById('product-barcode');
        this.productNameInput = document.getElementById('product-name');
        this.productDescriptionInput = document.getElementById('product-description');
        this.productBrandInput = document.getElementById('product-brand');
        this.productCategorySelect = document.getElementById('product-category');
        this.productUnitSelect = document.getElementById('product-unit');
        this.productWeightInput = document.getElementById('product-weight');
        this.productDimensionsInput = document.getElementById('product-dimensions');
        this.productImagePathInput = document.getElementById('product-image-path');
        this.imagePreview = document.getElementById('image-preview');
        this.imagePreviewContainer = document.getElementById('image-preview-container');
        this.productStatusSelect = document.getElementById('product-status');
        this.productPriceInput = document.getElementById('product-price');
        this.productCostPriceInput = document.getElementById('product-cost-price');
        this.productStockQuantityInput = document.getElementById('product-stock-quantity');
        this.productMinStockInput = document.getElementById('product-min-stock');
        this.productAvailableForSaleInput = document.getElementById('product-available-for-sale');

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
                this.productManager.currentPage = 1;
                await this.productManager.loadProducts(this.searchInput.value);
                this.renderProducts();
            });
        }

        // Ordenação da tabela
        document.querySelectorAll('th.sortable').forEach(th => {
            th.addEventListener('click', async () => {
                const column = th.dataset.sort;

                if (this.productManager.sortColumn === column) {
                    this.productManager.sortDirection =
                        this.productManager.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    this.productManager.sortColumn = column;
                    this.productManager.sortDirection = 'asc';
                }

                this.productManager.currentPage = 1;

                document.querySelectorAll('th.sortable').forEach(el => {
                    el.classList.remove('asc', 'desc');
                });

                th.classList.add(this.productManager.sortDirection);

                await this.productManager.loadProducts(this.searchInput?.value || '');
                this.renderProducts();
            });
        });

        // Checkbox selecionar todos
        if (this.selectAllCheckbox) {
            this.selectAllCheckbox.addEventListener('change', () => {
                const products = this.productManager.getPaginatedProducts(this.searchInput?.value || '');
                this.productManager.toggleSelectAll(products);
                this.renderProducts();
            });
        }

        // Botão novo produto
        if (this.newProductBtn) {
            this.newProductBtn.addEventListener('click', () => this.addProduct());
        }

        // Botão exportar
        if (this.exportBtn) {
            this.exportBtn.addEventListener('click', () => {
                this.productManager.exportToCSV();
                this.showToast('Dados exportados com sucesso!');
            });
        }

        // Abas do formulário
        this.tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Submissão do formulário
        if (this.productForm) {
            this.productForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Botão cancelar
        if (this.cancelBtn) {
            this.cancelBtn.addEventListener('click', () => this.closeModal(this.productModal));
        }

        // Confirmação de exclusão
        if (this.deleteConfirmBtn) {
            this.deleteConfirmBtn.addEventListener('click', () => this.deleteProduct());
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

        // Preview de imagem
        this.setupImagePreview();

        this.setupPaginationListeners();
    }

    // Configurar event listeners para paginação
    setupPaginationListeners() {
        if (this.recordsPerPageSelect) {
            this.recordsPerPageSelect.addEventListener('change', async (e) => {
                this.productManager.setRecordsPerPage(e.target.value);
                await this.productManager.loadProducts(this.searchInput?.value || '');
                this.renderProducts();
            });
        }

        const paginationButtons = [
            { btn: this.firstPageBtn, action: () => this.productManager.firstPage() },
            { btn: this.prevPageBtn, action: () => this.productManager.previousPage() },
            { btn: this.nextPageBtn, action: () => this.productManager.nextPage() },
            { btn: this.lastPageBtn, action: () => this.productManager.lastPage() }
        ];

        paginationButtons.forEach(({ btn, action }) => {
            if (btn) {
                btn.addEventListener('click', async () => {
                    if (action()) {
                        await this.productManager.loadProducts(this.searchInput?.value || '');
                        this.renderProducts();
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

    // Trocar aba do formulário
    switchTab(tabName) {
        this.currentTab = tabName;

        // Atualizar botões das abas
        this.tabButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // Atualizar conteúdo das abas
        this.tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === `${tabName}-tab`) {
                content.classList.add('active');
            }
        });
    }

    // Renderizar produtos na tabela
    async renderProducts() {
        if (!this.tableBody) return;

        if (this.productManager.isLoading) {
            this.tableBody.innerHTML = '<tr><td colspan="11" class="text-center">Carregando...</td></tr>';
            this.renderPagination();
            return;
        }

        const products = this.productManager.getPaginatedProducts(this.searchInput?.value || '');
        this.tableBody.innerHTML = '';

        if (products.length === 0) {
            this.tableBody.innerHTML = '<tr><td colspan="11" class="text-center">Nenhum produto encontrado</td></tr>';
            this.renderPagination();
            return;
        }

        products.forEach(product => {
            const row = document.createElement('tr');

            // Checkbox
            const checkboxCell = document.createElement('td');
            checkboxCell.className = 'checkbox-column';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = this.productManager.isProductSelected(product.id);
            checkbox.addEventListener('change', () => {
                this.productManager.toggleProductSelection(product.id);
                this.renderProducts();
            });
            checkboxCell.appendChild(checkbox);
            row.appendChild(checkboxCell);

            // ID
            const idCell = document.createElement('td');
            idCell.textContent = product.id;
            row.appendChild(idCell);

            // Código
            const codeCell = document.createElement('td');
            codeCell.textContent = product.code;
            row.appendChild(codeCell);

            // Nome
            const nameCell = document.createElement('td');
            nameCell.textContent = product.name;
            nameCell.style.maxWidth = '200px';
            nameCell.style.overflow = 'hidden';
            nameCell.style.textOverflow = 'ellipsis';
            nameCell.style.whiteSpace = 'nowrap';
            nameCell.title = product.name;
            row.appendChild(nameCell);

            // Marca
            const brandCell = document.createElement('td');
            brandCell.textContent = product.brand || '-';
            row.appendChild(brandCell);

            // Categoria
            const categoryCell = document.createElement('td');
            categoryCell.textContent = product.category || '-';
            row.appendChild(categoryCell);

            // Preço
            const priceCell = document.createElement('td');
            priceCell.textContent = formatCurrency(product.price);
            row.appendChild(priceCell);

            // Estoque
            const stockCell = document.createElement('td');
            stockCell.textContent = product.stock_quantity;
            if (product.stock_quantity <= (product.min_stock || 0)) {
                stockCell.style.color = 'var(--error)';
                stockCell.style.fontWeight = 'bold';
            }
            row.appendChild(stockCell);

            // Status
            const statusCell = document.createElement('td');
            const statusBadge = document.createElement('span');
            statusBadge.className = `status-badge status-${product.status.toLowerCase()}`;
            statusBadge.textContent = product.status;
            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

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
            editBtn.title = 'Editar produto';
            editBtn.addEventListener('click', () => this.editProduct(product.id));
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
            deleteBtn.title = 'Excluir produto';
            deleteBtn.addEventListener('click', () => this.confirmDeleteProduct(product.id));
            deleteCell.appendChild(deleteBtn);
            row.appendChild(deleteCell);

            this.tableBody.appendChild(row);
        });

        // Atualizar checkbox "selecionar todos"
        if (this.selectAllCheckbox) {
            this.selectAllCheckbox.checked = products.length > 0 && this.productManager.selectedProducts.size === products.length;
        }

        this.renderPagination();
    }

    // Renderizar controles de paginação
    renderPagination() {
        const paginationInfo = this.productManager.getPaginationInfo();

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
            if (this.productManager.goToPage(pageNumber)) {
                await this.productManager.loadProducts(this.searchInput?.value || '');
                this.renderProducts();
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

    // Adicionar novo produto
    addProduct() {
        this.selectedProduct = null;
        this.modalTitle.textContent = 'Novo Produto';
        this.clearForm();
        this.switchTab('basic');
        this.openModal(this.productModal);
    }

    // Editar produto existente
    editProduct(id) {
        const product = this.productManager.getProductById(id);
        if (!product) {
            this.showToast('Produto não encontrado', 'error');
            return;
        }

        this.selectedProduct = product;
        this.modalTitle.textContent = 'Editar Produto';
        this.populateForm(product);
        this.switchTab('basic');
        this.openModal(this.productModal);
    }

    // Confirmar exclusão de produto
    confirmDeleteProduct(id) {
        this.selectedProduct = this.productManager.getProductById(id);
        if (!this.selectedProduct) {
            this.showToast('Produto não encontrado', 'error');
            return;
        }
        this.openModal(this.confirmationModal);
    }

    // Excluir produto
    async deleteProduct() {
        if (!this.selectedProduct) return;

        try {
            await this.productManager.deleteProduct(this.selectedProduct.id);
            this.showToast('Produto excluído com sucesso!', 'success');
            this.closeModal(this.confirmationModal);
            this.renderProducts();
        } catch (error) {
            this.showToast('Erro ao excluir produto: ' + error.message, 'error');
        }
    }

    // Manipular submissão do formulário
    async handleFormSubmit(e) {
        e.preventDefault();

        try {
            // Construir URL da imagem baseado no caminho especificado
            let imageUrl = '';
            if (this.productImagePathInput.value.trim()) {
                imageUrl = `assets/products/${this.productImagePathInput.value.trim()}`;
            }

            const formData = {
                code: this.productCodeInput.value.trim(),
                name: this.productNameInput.value.trim(),
                description: this.productDescriptionInput.value.trim(),
                brand: this.productBrandInput.value.trim(),
                category: this.productCategorySelect.value,
                unit: this.productUnitSelect.value,
                price: parseFloat(this.productPriceInput.value) || 0,
                cost_price: parseFloat(this.productCostPriceInput.value) || 0,
                stock_quantity: parseInt(this.productStockQuantityInput.value) || 0,
                min_stock: parseInt(this.productMinStockInput.value) || 0,
                available_for_sale: this.productAvailableForSaleInput.checked ? 1 : 0,
                image_url: imageUrl || (this.selectedProduct ? this.selectedProduct.image_url : ''),
                barcode: this.productBarcodeInput.value.trim(),
                weight: parseFloat(this.productWeightInput.value) || 0,
                dimensions: this.productDimensionsInput.value.trim(),
                status: this.productStatusSelect.value
            };

            if (this.selectedProduct) {
                // Atualizar produto existente
                await this.productManager.updateProduct(this.selectedProduct.id, formData);
                this.showToast('Produto atualizado com sucesso!', 'success');
            } else {
                // Criar novo produto
                await this.productManager.addProduct(formData);
                this.showToast('Produto criado com sucesso!', 'success');
            }

            this.closeModal(this.productModal);
            this.renderProducts();
        } catch (error) {
            this.showToast('Erro ao salvar produto: ' + error.message, 'error');
        }
    }

    // Preencher formulário com dados do produto
    populateForm(product) {
        this.productIdInput.value = product.id;
        this.productCodeInput.value = product.code;
        this.productBarcodeInput.value = product.barcode || '';
        this.productNameInput.value = product.name;
        this.productDescriptionInput.value = product.description || '';
        this.productBrandInput.value = product.brand || '';
        this.productCategorySelect.value = product.category || '';
        this.productUnitSelect.value = product.unit;
        this.productWeightInput.value = product.weight || '';
        this.productDimensionsInput.value = product.dimensions || '';
        this.productStatusSelect.value = product.status;
        this.productPriceInput.value = product.price;
        this.productCostPriceInput.value = product.cost_price || '';
        this.productStockQuantityInput.value = product.stock_quantity;
        this.productMinStockInput.value = product.min_stock || '';
        this.productAvailableForSaleInput.checked = product.available_for_sale;
        
        // Extrair nome do arquivo da URL da imagem
        if (product.image_url && product.image_url.startsWith('assets/products/')) {
            const imageName = product.image_url.replace('assets/products/', '');
            this.productImagePathInput.value = imageName;
            this.showImagePreview(product.image_url);
        } else {
            this.productImagePathInput.value = '';
            this.hideImagePreview();
        }
    }

    // Configurar preview de imagem
    setupImagePreview() {
        if (!this.productImagePathInput) return;

        // Listener para mudanças no campo de caminho da imagem
        this.productImagePathInput.addEventListener('input', () => {
            const imagePath = this.productImagePathInput.value.trim();
            if (imagePath) {
                const fullPath = `assets/products/${imagePath}`;
                this.showImagePreview(fullPath);
            } else {
                this.hideImagePreview();
            }
        });

        // Listener para quando o campo perde o foco (blur)
        this.productImagePathInput.addEventListener('blur', () => {
            const imagePath = this.productImagePathInput.value.trim();
            if (imagePath) {
                const fullPath = `assets/products/${imagePath}`;
                this.validateImagePath(fullPath);
            }
        });
    }

    // Validar se o caminho da imagem existe
    async validateImagePath(imagePath) {
        try {
            const img = new Image();
            img.onload = () => {
                // Imagem carregou com sucesso
                this.showToast('Imagem encontrada!', 'success');
            };
            img.onerror = () => {
                // Imagem não foi encontrada
                this.showToast('Imagem não encontrada no caminho especificado', 'warning');
            };
            img.src = imagePath;
        } catch (error) {
            this.showToast('Erro ao validar caminho da imagem', 'error');
        }
    }

    // Mostrar preview da imagem
    showImagePreview(imageSrc) {
        if (this.imagePreview && this.imagePreviewContainer) {
            this.imagePreview.src = imageSrc;
            this.imagePreviewContainer.style.display = 'block';
        }
    }

    // Esconder preview da imagem
    hideImagePreview() {
        if (this.imagePreview && this.imagePreviewContainer) {
            this.imagePreview.src = '';
            this.imagePreviewContainer.style.display = 'none';
        }
    }

    // Limpar formulário
    clearForm() {
        this.productIdInput.value = 'Automático';
        this.productCodeInput.value = '';
        this.productBarcodeInput.value = '';
        this.productNameInput.value = '';
        this.productDescriptionInput.value = '';
        this.productBrandInput.value = '';
        this.productCategorySelect.value = '';
        this.productUnitSelect.value = 'UN';
        this.productWeightInput.value = '';
        this.productDimensionsInput.value = '';
        this.productStatusSelect.value = 'Ativo';
        this.productPriceInput.value = '';
        this.productCostPriceInput.value = '';
        this.productStockQuantityInput.value = '';
        this.productMinStockInput.value = '';
        this.productAvailableForSaleInput.checked = true;
        this.productImagePathInput.value = '';
        this.hideImagePreview();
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
    const productManager = new ProductManager();
    const productUI = new ProductUI(productManager);

    // Carregar produtos iniciais
    await productManager.loadProducts();
    productUI.renderProducts();
});