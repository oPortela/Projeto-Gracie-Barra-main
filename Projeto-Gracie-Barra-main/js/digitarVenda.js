// Sistema de Vendas - Digitar Pedido de Venda
// Versão: 1.0

// Classe principal para gerenciar vendas
class SalesSystem {
    constructor() {
        this.currentSale = {
            id: null,
            number: this.generateSaleNumber(),
            client: {},
            items: [],
            totals: {
                subtotal: 0,
                discount: 0,
                freight: 0,
                insurance: 0,
                otherExpenses: 0,
                total: 0
            },
            payment: {
                method: '',
                terms: '',
                installments: []
            }
        };
        
        this.products = [];
        this.selectedProduct = null;
        this.isLoading = false;
        
        this.initializeSystem();
    }

    // Inicializar sistema
    initializeSystem() {
        this.initializeElements();
        this.setupEventListeners();
        this.setupSidebarFunctionality();
        this.loadInitialData();
        this.updateOrderNumber();
        this.setCurrentDate();
    }

    // Inicializar elementos DOM
    initializeElements() {
        // Elementos principais
        this.addItemBtn = document.getElementById('addItem');
        this.saveButton = document.getElementById('saveButton');
        this.backButton = document.getElementById('backButton');
        
        // Campos do formulário
        this.orderNumberInput = document.getElementById('orderNumber');
        this.customerCodeInput = document.getElementById('customerCode');
        this.customerNameInput = document.getElementById('customerName');
        this.documentInput = document.getElementById('document');
        this.orderDateInput = document.getElementById('orderDate');
        this.sellerSelect = document.getElementById('seller');
        this.freightSelect = document.getElementById('freight');
        this.carrierSelect = document.getElementById('carrier');
        this.freightValueInput = document.getElementById('freightValue');
        this.insuranceValueInput = document.getElementById('insuranceValue');
        this.observationsTextarea = document.getElementById('observations');
        this.paymentMethodSelect = document.getElementById('paymentMethod');
        this.paymentTermSelect = document.getElementById('paymentTerm');
        
        // Tabelas
        this.itemsTableBody = document.getElementById('itemsTableBody');
        this.installmentsTableBody = document.getElementById('installmentsTableBody');
        
        // Elementos de resumo
        this.subtotalSpan = document.getElementById('subtotal');
        this.discountSpan = document.getElementById('discount');
        this.otherExpensesSpan = document.getElementById('otherExpenses');
        this.freightInsuranceSpan = document.getElementById('freightInsurance');
        this.totalSpan = document.getElementById('total');
        
        // Modais
        this.productSelectionModal = document.getElementById('product-selection-modal');
        this.productInfoModal = document.getElementById('product-info-modal');
        this.imageModal = document.getElementById('image-modal');
        
        // Elementos dos modais
        this.productsList = document.getElementById('products-list');
        this.searchTypeSelect = document.getElementById('search-type');
        this.productSearchInput = document.getElementById('product-search-input');
        this.searchProductsBtn = document.getElementById('search-products-btn');
        
        // Modal de informações do produto
        this.productImage = document.getElementById('product-image');
        this.productName = document.getElementById('product-name');
        this.productObs = document.getElementById('product-obs');
        this.productUnit = document.getElementById('product-unit');
        this.productUnitType = document.getElementById('product-unit-type');
        this.productPrice = document.getElementById('product-price');
        this.itemQuantity = document.getElementById('item-quantity');
        this.itemDiscount = document.getElementById('item-discount');
        this.itemUnitPrice = document.getElementById('item-unit-price');
        this.itemTotalPrice = document.getElementById('item-total-price');
        
        // Botões dos modais
        this.insertProductBtn = document.getElementById('insert-product-btn');
        this.cancelProductBtn = document.getElementById('cancel-product-btn');
        
        // Modal de imagem
        this.modalProductImage = document.getElementById('modal-product-image');
        
        // Toast
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toast-message');
        
        // Sidebar
        this.sidebarToggle = document.getElementById('sidebar-toggle');
        this.sidebar = document.getElementById('sidebar');
        this.overlay = document.getElementById('sidebar-overlay');
        this.submenuPanel = document.getElementById('submenu-panel');
        this.submenuClose = document.getElementById('submenu-close');
        this.submenuTitle = document.getElementById('submenu-title');
    }

    // Configurar event listeners
    setupEventListeners() {
        // Botão adicionar item
        if (this.addItemBtn) {
            this.addItemBtn.addEventListener('click', () => this.openProductSelection());
        }

        // Botões principais
        if (this.saveButton) {
            this.saveButton.addEventListener('click', () => this.saveSale());
        }

        if (this.backButton) {
            this.backButton.addEventListener('click', () => this.goBack());
        }

        // Campos de valor que afetam o total
        if (this.freightValueInput) {
            this.freightValueInput.addEventListener('input', () => this.updateTotals());
        }

        if (this.insuranceValueInput) {
            this.insuranceValueInput.addEventListener('input', () => this.updateTotals());
        }

        // Busca de produtos
        if (this.searchProductsBtn) {
            this.searchProductsBtn.addEventListener('click', () => this.searchProducts());
        }

        if (this.productSearchInput) {
            this.productSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchProducts();
                }
            });
        }

        // Modal de informações do produto
        if (this.itemQuantity) {
            this.itemQuantity.addEventListener('input', () => this.updateItemCalculation());
        }

        if (this.itemDiscount) {
            this.itemDiscount.addEventListener('input', () => this.updateItemCalculation());
        }

        if (this.insertProductBtn) {
            this.insertProductBtn.addEventListener('click', () => this.insertProductToSale());
        }

        if (this.cancelProductBtn) {
            this.cancelProductBtn.addEventListener('click', () => this.closeModal(this.productInfoModal));
        }

        // Clique na imagem do produto para ampliar
        if (this.productImage) {
            this.productImage.addEventListener('click', () => this.showImageModal());
        }

        // Fechar modais
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal);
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

        // Busca de cliente por código
        if (this.customerCodeInput) {
            this.customerCodeInput.addEventListener('blur', () => this.searchClientByCode());
        }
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

    // Carregar dados iniciais
    async loadInitialData() {
        try {
            await this.loadProducts();
        } catch (error) {
            console.error('Erro ao carregar dados iniciais:', error);
            this.showToast('Erro ao carregar dados iniciais', 'error');
        }
    }

    // Carregar produtos
    async loadProducts() {
        try {
            const response = await fetch('./api/products.php?action=list&available_for_sale=1');
            const data = await response.json();

            if (data.success) {
                this.products = data.products || [];
            } else {
                // Dados de fallback
                this.products = [
                    {
                        id: 469,
                        code: '469',
                        name: 'Processador Intel Core i9 9400H',
                        brand: 'INTEL',
                        unit: 'UN',
                        price: 1987.45,
                        stock_quantity: 15,
                        image_url: 'https://via.placeholder.com/200x200/0066cc/ffffff?text=Intel+i9',
                        barcode: '7449125368793'
                    },
                    {
                        id: 471,
                        code: '471',
                        name: 'Processador AMD Ryzen 7 5800X',
                        brand: 'AMD',
                        unit: 'UN',
                        price: 962.14,
                        stock_quantity: 8,
                        image_url: 'https://via.placeholder.com/200x200/ff6600/ffffff?text=AMD+Ryzen',
                        barcode: '7494125368793'
                    },
                    {
                        id: 502,
                        code: '502',
                        name: 'Processador Intel Core i3-13900k',
                        brand: 'INTEL',
                        unit: 'UN',
                        price: 689.99,
                        stock_quantity: 12,
                        image_url: 'https://via.placeholder.com/200x200/0066cc/ffffff?text=Intel+i3',
                        barcode: '7449125368793'
                    }
                ];
            }
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.products = [];
        }
    }

    // Gerar número da venda
    generateSaleNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        const time = now.getTime().toString().slice(-4);
        return `VD${year}${month}${day}${time}`;
    }

    // Atualizar número do pedido
    updateOrderNumber() {
        if (this.orderNumberInput) {
            this.orderNumberInput.value = this.currentSale.number;
        }
    }

    // Definir data atual
    setCurrentDate() {
        if (this.orderDateInput) {
            const today = new Date().toISOString().split('T')[0];
            this.orderDateInput.value = today;
        }
    }

    // Abrir seleção de produtos
    openProductSelection() {
        this.renderProductsList();
        this.openModal(this.productSelectionModal);
    }

    // Renderizar lista de produtos
    renderProductsList(filteredProducts = null) {
        const productsToShow = filteredProducts || this.products;
        
        if (!this.productsList) return;

        this.productsList.innerHTML = '';

        if (productsToShow.length === 0) {
            this.productsList.innerHTML = '<div class="no-products">Nenhum produto encontrado</div>';
            return;
        }

        productsToShow.forEach(product => {
            const productItem = document.createElement('div');
            productItem.className = 'product-item';
            productItem.innerHTML = `
                <img src="${product.image_url || 'https://via.placeholder.com/60x60/cccccc/666666?text=Sem+Imagem'}" 
                     alt="${product.name}" class="product-item-image">
                <div class="product-item-info">
                    <div class="product-item-code">${product.code}</div>
                    <div class="product-item-name">${product.name}</div>
                    <div class="product-item-details">
                        <span>Cód. Barras: ${product.barcode || 'N/A'}</span>
                        <span>Marca: ${product.brand || 'N/A'}</span>
                        <span>Und.: ${product.unit}</span>
                    </div>
                </div>
                <div class="product-item-price">R$ ${this.formatCurrency(product.price)}</div>
            `;

            productItem.addEventListener('click', () => this.selectProduct(product));
            this.productsList.appendChild(productItem);
        });
    }

    // Buscar produtos
    searchProducts() {
        const searchType = this.searchTypeSelect?.value || 'name';
        const searchTerm = this.productSearchInput?.value.toLowerCase().trim();

        if (!searchTerm) {
            this.renderProductsList();
            return;
        }

        const filteredProducts = this.products.filter(product => {
            switch (searchType) {
                case 'code':
                    return product.code.toLowerCase().includes(searchTerm);
                case 'name':
                    return product.name.toLowerCase().includes(searchTerm);
                case 'brand':
                    return product.brand?.toLowerCase().includes(searchTerm);
                default:
                    return product.name.toLowerCase().includes(searchTerm);
            }
        });

        this.renderProductsList(filteredProducts);
    }

    // Selecionar produto
    selectProduct(product) {
        this.selectedProduct = product;
        this.closeModal(this.productSelectionModal);
        this.showProductInfo(product);
    }

    // Mostrar informações do produto
    showProductInfo(product) {
        if (this.productImage) {
            this.productImage.src = product.image_url || 'https://via.placeholder.com/200x200/cccccc/666666?text=Sem+Imagem';
            this.productImage.alt = product.name;
        }

        if (this.productName) {
            this.productName.textContent = product.name;
        }

        if (this.productObs) {
            this.productObs.textContent = product.description || 'N/A';
        }

        if (this.productUnit) {
            this.productUnit.textContent = `${product.stock_quantity || 0}x1`;
        }

        if (this.productUnitType) {
            this.productUnitType.textContent = product.unit;
        }

        if (this.productPrice) {
            this.productPrice.textContent = `R$ ${this.formatCurrency(product.price)}`;
        }

        // Resetar campos de quantidade e desconto
        if (this.itemQuantity) {
            this.itemQuantity.value = 1;
        }

        if (this.itemDiscount) {
            this.itemDiscount.value = 0;
        }

        this.updateItemCalculation();
        this.openModal(this.productInfoModal);
    }

    // Atualizar cálculo do item
    updateItemCalculation() {
        if (!this.selectedProduct) return;

        const quantity = parseFloat(this.itemQuantity?.value || 1);
        const discountPercent = parseFloat(this.itemDiscount?.value || 0);
        const unitPrice = this.selectedProduct.price;

        const discountAmount = (unitPrice * discountPercent) / 100;
        const finalUnitPrice = unitPrice - discountAmount;
        const totalPrice = finalUnitPrice * quantity;

        if (this.itemUnitPrice) {
            this.itemUnitPrice.value = finalUnitPrice.toFixed(2);
        }

        if (this.itemTotalPrice) {
            this.itemTotalPrice.value = totalPrice.toFixed(2);
        }
    }

    // Inserir produto na venda
    insertProductToSale() {
        if (!this.selectedProduct) return;

        const quantity = parseFloat(this.itemQuantity?.value || 1);
        const discountPercent = parseFloat(this.itemDiscount?.value || 0);
        const unitPrice = this.selectedProduct.price;
        const discountAmount = (unitPrice * discountPercent) / 100;
        const finalUnitPrice = unitPrice - discountAmount;
        const totalPrice = finalUnitPrice * quantity;

        const item = {
            id: Date.now(), // ID temporário
            product_id: this.selectedProduct.id,
            product_code: this.selectedProduct.code,
            product_name: this.selectedProduct.name,
            quantity: quantity,
            unit_price: unitPrice,
            discount_percent: discountPercent,
            discount_amount: discountAmount * quantity,
            final_unit_price: finalUnitPrice,
            total_amount: totalPrice
        };

        this.currentSale.items.push(item);
        this.renderItemsTable();
        this.updateTotals();
        this.closeModal(this.productInfoModal);
        this.showToast('Produto adicionado com sucesso!', 'success');
    }

    // Renderizar tabela de itens
    renderItemsTable() {
        if (!this.itemsTableBody) return;

        this.itemsTableBody.innerHTML = '';

        this.currentSale.items.forEach((item, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.product_name}</td>
                <td>${item.quantity}</td>
                <td>R$ ${this.formatCurrency(item.unit_price)}</td>
                <td>${item.discount_percent}%</td>
                <td>R$ ${this.formatCurrency(item.discount_amount)}</td>
                <td>R$ ${this.formatCurrency(item.total_amount)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="salesSystem.removeItem(${index})" title="Remover item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"></polyline>
                            <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                        </svg>
                    </button>
                </td>
            `;
            this.itemsTableBody.appendChild(row);
        });
    }

    // Remover item
    removeItem(index) {
        if (confirm('Deseja remover este item?')) {
            this.currentSale.items.splice(index, 1);
            this.renderItemsTable();
            this.updateTotals();
            this.showToast('Item removido com sucesso!', 'success');
        }
    }

    // Atualizar totais
    updateTotals() {
        const subtotal = this.currentSale.items.reduce((sum, item) => sum + item.total_amount, 0);
        const discount = this.currentSale.items.reduce((sum, item) => sum + item.discount_amount, 0);
        const freight = parseFloat(this.freightValueInput?.value || 0);
        const insurance = parseFloat(this.insuranceValueInput?.value || 0);
        const otherExpenses = 0; // Pode ser implementado depois
        const total = subtotal - discount + freight + insurance + otherExpenses;

        this.currentSale.totals = {
            subtotal,
            discount,
            freight,
            insurance,
            otherExpenses,
            total
        };

        // Atualizar interface
        if (this.subtotalSpan) {
            this.subtotalSpan.textContent = `R$ ${this.formatCurrency(subtotal)}`;
        }

        if (this.discountSpan) {
            this.discountSpan.textContent = `R$ ${this.formatCurrency(discount)}`;
        }

        if (this.freightInsuranceSpan) {
            this.freightInsuranceSpan.textContent = `R$ ${this.formatCurrency(freight + insurance)}`;
        }

        if (this.otherExpensesSpan) {
            this.otherExpensesSpan.textContent = `R$ ${this.formatCurrency(otherExpenses)}`;
        }

        if (this.totalSpan) {
            this.totalSpan.textContent = `R$ ${this.formatCurrency(total)}`;
        }
    }

    // Buscar cliente por código
    async searchClientByCode() {
        const clientCode = this.customerCodeInput?.value.trim();
        
        if (!clientCode) return;

        try {
            const response = await fetch(`./api/clients.php?action=get&id=${clientCode}`);
            const data = await response.json();

            if (data.success && data.client) {
                const client = data.client;
                
                if (this.customerNameInput) {
                    this.customerNameInput.value = client.name;
                }

                if (this.documentInput) {
                    this.documentInput.value = client.cpf_cnpj;
                }

                this.currentSale.client = client;
            } else {
                this.showToast('Cliente não encontrado', 'warning');
            }
        } catch (error) {
            console.error('Erro ao buscar cliente:', error);
            this.showToast('Erro ao buscar cliente', 'error');
        }
    }

    // Mostrar modal de imagem
    showImageModal() {
        if (this.selectedProduct && this.modalProductImage) {
            this.modalProductImage.src = this.selectedProduct.image_url || 'https://via.placeholder.com/400x400/cccccc/666666?text=Sem+Imagem';
            this.modalProductImage.alt = this.selectedProduct.name;
            this.openModal(this.imageModal);
        }
    }

    // Salvar venda
    async saveSale() {
        try {
            if (this.currentSale.items.length === 0) {
                this.showToast('Adicione pelo menos um item à venda', 'warning');
                return;
            }

            if (!this.customerNameInput?.value.trim()) {
                this.showToast('Informe o cliente', 'warning');
                return;
            }

            // Preparar dados da venda
            const saleData = {
                sale_number: this.currentSale.number,
                client_name: this.customerNameInput.value.trim(),
                client_document: this.documentInput?.value.trim() || '',
                seller_name: this.sellerSelect?.options[this.sellerSelect.selectedIndex]?.text || '',
                sale_date: this.orderDateInput?.value || new Date().toISOString().split('T')[0],
                subtotal: this.currentSale.totals.subtotal,
                discount_amount: this.currentSale.totals.discount,
                freight_amount: this.currentSale.totals.freight,
                insurance_amount: this.currentSale.totals.insurance,
                other_expenses: this.currentSale.totals.otherExpenses,
                total_amount: this.currentSale.totals.total,
                payment_method: this.paymentMethodSelect?.options[this.paymentMethodSelect.selectedIndex]?.text || '',
                payment_terms: this.paymentTermSelect?.options[this.paymentTermSelect.selectedIndex]?.text || '',
                freight_type: this.freightSelect?.value || 'Por conta',
                carrier: this.carrierSelect?.options[this.carrierSelect.selectedIndex]?.text || '',
                observations: this.observationsTextarea?.value.trim() || '',
                items: this.currentSale.items
            };

            const response = await fetch('./api/sales.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'create',
                    ...saleData
                })
            });

            const data = await response.json();

            if (data.success) {
                this.showToast('Venda salva com sucesso!', 'success');
                // Resetar formulário ou redirecionar
                setTimeout(() => {
                    this.resetSale();
                }, 2000);
            } else {
                this.showToast('Erro ao salvar venda: ' + (data.message || 'Erro desconhecido'), 'error');
            }
        } catch (error) {
            console.error('Erro ao salvar venda:', error);
            this.showToast('Erro ao salvar venda', 'error');
        }
    }

    // Resetar venda
    resetSale() {
        this.currentSale = {
            id: null,
            number: this.generateSaleNumber(),
            client: {},
            items: [],
            totals: {
                subtotal: 0,
                discount: 0,
                freight: 0,
                insurance: 0,
                otherExpenses: 0,
                total: 0
            },
            payment: {
                method: '',
                terms: '',
                installments: []
            }
        };

        // Limpar formulário
        if (this.customerCodeInput) this.customerCodeInput.value = '';
        if (this.customerNameInput) this.customerNameInput.value = '';
        if (this.documentInput) this.documentInput.value = '';
        if (this.freightValueInput) this.freightValueInput.value = '0.00';
        if (this.insuranceValueInput) this.insuranceValueInput.value = '0.00';
        if (this.observationsTextarea) this.observationsTextarea.value = '';

        this.updateOrderNumber();
        this.setCurrentDate();
        this.renderItemsTable();
        this.updateTotals();
    }

    // Voltar
    goBack() {
        if (confirm('Deseja sair sem salvar? Todas as alterações serão perdidas.')) {
            window.history.back();
        }
    }

    // Utilitários
    formatCurrency(value) {
        return parseFloat(value || 0).toFixed(2).replace('.', ',');
    }

    openModal(modal) {
        if (modal) {
            modal.classList.add('show');
            modal.style.display = 'flex';
        }
    }

    closeModal(modal) {
        if (modal) {
            modal.classList.remove('show');
            modal.style.display = 'none';
        }
    }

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

// Inicializar sistema quando DOM estiver carregado
let salesSystem;

document.addEventListener('DOMContentLoaded', () => {
    salesSystem = new SalesSystem();
});