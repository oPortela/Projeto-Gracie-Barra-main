document.addEventListener('DOMContentLoaded', function() {
    // Elementos DOM
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const submenuPanel = document.getElementById('submenu-panel');
    const submenuClose = document.getElementById('submenu-close');
    const submenuTitle = document.getElementById('submenu-title');
    
    // Elementos da tabela e modal
    const searchInput = document.getElementById('search-input');
    const btnLancamento = document.getElementById('btn-lancamento');
    const stockTable = document.getElementById('stock-table');
    const stockTbody = document.getElementById('stock-tbody');
    const loading = document.getElementById('loading');
    const emptyState = document.getElementById('empty-state');
    
    // Modal elements
    const modalOverlay = document.getElementById('modal-overlay');
    const modalClose = document.getElementById('modal-close');
    const btnCancelar = document.getElementById('btn-cancelar');
    const btnSalvar = document.getElementById('btn-salvar');
    const formMovimentacao = document.getElementById('form-movimentacao');
    
    // Modal histórico elements
    const modalHistoricoOverlay = document.getElementById('modal-historico-overlay');
    const modalHistoricoClose = document.getElementById('modal-historico-close');
    const btnFecharHistorico = document.getElementById('btn-fechar-historico');
    const produtoNome = document.getElementById('produto-nome');
    const produtoCodigo = document.getElementById('produto-codigo');
    const estoqueAtualHistorico = document.getElementById('estoque-atual-historico');
    const totalEntradasHistorico = document.getElementById('total-entradas-historico');
    const totalSaidasHistorico = document.getElementById('total-saidas-historico');
    const ultimaMovimentacaoHistorico = document.getElementById('ultima-movimentacao-historico');
    const historyTbody = document.getElementById('history-tbody');
    const historyLoading = document.getElementById('history-loading');
    const historyEmptyState = document.getElementById('history-empty-state');
    
    // Filtros do histórico
    const filtroTipo = document.getElementById('filtro-tipo');
    const filtroDataInicio = document.getElementById('filtro-data-inicio');
    const filtroDataFim = document.getElementById('filtro-data-fim');
    const btnFiltrar = document.getElementById('btn-filtrar');
    const btnLimparFiltros = document.getElementById('btn-limpar-filtros');
    
    // Form elements
    const codProdutoInput = document.getElementById('cod_produto');
    const descricaoProdutoInput = document.getElementById('descricao_produto');
    const estoqueAtualInput = document.getElementById('estoque_atual');
    const quantidadeInput = document.getElementById('quantidade');
    const dataMovimentacaoInput = document.getElementById('data_movimentacao');
    const observacoesInput = document.getElementById('observacoes');
    
    // Dados dos produtos (simulado)
    let produtos = [];
    let produtosFiltrados = [];

    // Inicialização
    init();

    function init() {
        setupEventListeners();
        setupSidebar();
        setDataAtual();
        carregarProdutos();
    }

    function setupEventListeners() {
        // Sidebar events
        sidebarToggle?.addEventListener('click', toggleSidebar);
        overlay?.addEventListener('click', closeSidebar);
        submenuClose?.addEventListener('click', closeSubmenu);
        
        // Search
        searchInput.addEventListener('input', filtrarProdutos);
        
        // Modal events
        btnLancamento.addEventListener('click', abrirModal);
        modalClose.addEventListener('click', fecharModal);
        btnCancelar.addEventListener('click', fecharModal);
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                fecharModal();
            }
        });
        
        // Modal histórico events
        modalHistoricoClose.addEventListener('click', fecharModalHistorico);
        btnFecharHistorico.addEventListener('click', fecharModalHistorico);
        modalHistoricoOverlay.addEventListener('click', function(e) {
            if (e.target === modalHistoricoOverlay) {
                fecharModalHistorico();
            }
        });
        
        // Filtros do histórico
        btnFiltrar.addEventListener('click', aplicarFiltros);
        btnLimparFiltros.addEventListener('click', limparFiltros);
        
        // Form events
        codProdutoInput.addEventListener('blur', buscarProduto);
        formMovimentacao.addEventListener('submit', salvarMovimentacao);
        
        // ESC key to close modal
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                fecharModal();
                fecharModalHistorico();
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

        // Initialize with estoque active (but don't open submenu automatically)
        const estoqueItem = document.querySelector('[data-submenu="estoque"]');
        if (estoqueItem) {
            estoqueItem.classList.add('active');
        }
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

    function setDataAtual() {
        const hoje = new Date();
        const dataFormatada = hoje.toISOString().split('T')[0];
        dataMovimentacaoInput.value = dataFormatada;
    }

    async function carregarProdutos() {
        try {
            showLoading(true);
            
            const response = await fetch('api/products.php?action=list_stock');
            const result = await response.json();
            
            if (result.success) {
                produtos = result.data || [];
                produtosFiltrados = [...produtos];
                renderizarTabela();
            } else {
                showError('Erro ao carregar produtos: ' + (result.message || 'Erro desconhecido'));
                showEmptyState();
            }
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            showError('Erro de conexão ao carregar produtos');
            showEmptyState();
        } finally {
            showLoading(false);
        }
    }

    function renderizarTabela() {
        if (produtosFiltrados.length === 0) {
            showEmptyState();
            return;
        }

        hideEmptyState();
        
        const tbody = stockTbody;
        tbody.innerHTML = '';

        produtosFiltrados.forEach(produto => {
            const row = document.createElement('tr');
            row.className = 'product-row';
            row.innerHTML = `
                <td>${produto.codigo || 'N/A'}</td>
                <td>${produto.nome || 'N/A'}</td>
                <td class="text-success">${produto.total_entrada || 0}</td>
                <td class="text-error">${produto.total_saida || 0}</td>
                <td class="font-weight-bold ${getEstoqueClass(produto.estoque_atual)}">${produto.estoque_atual || 0}</td>
                <td>${formatarData(produto.ultima_movimentacao) || 'Nunca'}</td>
                <td>
                    <button class="action-btn" onclick="excluirProduto('${produto.codigo}')" title="Excluir produto">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                        </svg>
                    </button>
                </td>
            `;
            
            // Adicionar evento de clique na linha (exceto no botão de excluir)
            row.addEventListener('click', function(e) {
                // Não abrir histórico se clicou no botão de excluir
                if (e.target.closest('.action-btn')) {
                    return;
                }
                abrirHistoricoProduto(produto);
            });
            
            tbody.appendChild(row);
        });
    }

    function getEstoqueClass(estoque) {
        const quantidade = parseInt(estoque) || 0;
        if (quantidade <= 5) return 'text-error';
        if (quantidade <= 20) return 'text-warning';
        return 'text-success';
    }

    function formatarData(dataString) {
        if (!dataString) return null;
        
        try {
            const data = new Date(dataString);
            return data.toLocaleDateString('pt-BR');
        } catch (error) {
            return null;
        }
    }

    function filtrarProdutos() {
        const termo = searchInput.value.toLowerCase().trim();
        
        if (!termo) {
            produtosFiltrados = [...produtos];
        } else {
            produtosFiltrados = produtos.filter(produto => 
                (produto.codigo && produto.codigo.toLowerCase().includes(termo)) ||
                (produto.nome && produto.nome.toLowerCase().includes(termo))
            );
        }
        
        renderizarTabela();
    }

    function abrirModal() {
        limparFormulario();
        modalOverlay.classList.add('show');
        codProdutoInput.focus();
    }

    function fecharModal() {
        modalOverlay.classList.remove('show');
        limparFormulario();
    }

    function limparFormulario() {
        formMovimentacao.reset();
        setDataAtual();
        descricaoProdutoInput.value = '';
        estoqueAtualInput.value = '';
        btnSalvar.classList.remove('loading');
        btnSalvar.disabled = false;
    }

    async function buscarProduto() {
        const codigo = codProdutoInput.value.trim();
        
        if (!codigo) {
            descricaoProdutoInput.value = '';
            estoqueAtualInput.value = '';
            return;
        }

        try {
            const response = await fetch(`api/products.php?action=get_by_code&codigo=${encodeURIComponent(codigo)}`);
            const result = await response.json();
            
            if (result.success && result.data) {
                const produto = result.data;
                descricaoProdutoInput.value = produto.nome || '';
                estoqueAtualInput.value = produto.estoque_atual || 0;
            } else {
                descricaoProdutoInput.value = '';
                estoqueAtualInput.value = '';
                showError('Produto não encontrado');
            }
        } catch (error) {
            console.error('Erro ao buscar produto:', error);
            showError('Erro ao buscar produto');
        }
    }

    async function salvarMovimentacao(e) {
        e.preventDefault();
        
        if (!validarFormulario()) {
            return;
        }

        btnSalvar.classList.add('loading');
        btnSalvar.disabled = true;

        try {
            const formData = new FormData(formMovimentacao);
            
            const response = await fetch('api/products.php?action=movimentacao', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                showSuccess('Movimentação registrada com sucesso!');
                fecharModal();
                carregarProdutos(); // Recarregar dados
            } else {
                showError(result.message || 'Erro ao registrar movimentação');
            }
        } catch (error) {
            console.error('Erro ao salvar movimentação:', error);
            showError('Erro de conexão ao salvar movimentação');
        } finally {
            btnSalvar.classList.remove('loading');
            btnSalvar.disabled = false;
        }
    }

    function validarFormulario() {
        const codigo = codProdutoInput.value.trim();
        const quantidade = quantidadeInput.value.trim();
        const data = dataMovimentacaoInput.value.trim();

        if (!codigo) {
            showError('Código do produto é obrigatório');
            codProdutoInput.focus();
            return false;
        }

        if (!descricaoProdutoInput.value.trim()) {
            showError('Produto não encontrado. Verifique o código.');
            codProdutoInput.focus();
            return false;
        }

        if (!quantidade || parseInt(quantidade) <= 0) {
            showError('Quantidade deve ser maior que zero');
            quantidadeInput.focus();
            return false;
        }

        if (!data) {
            showError('Data é obrigatória');
            dataMovimentacaoInput.focus();
            return false;
        }

        // Validar saída não pode ser maior que estoque atual
        const tipoMovimentacao = document.querySelector('input[name="tipo_movimentacao"]:checked').value;
        if (tipoMovimentacao === 'saida') {
            const estoqueAtual = parseInt(estoqueAtualInput.value) || 0;
            const quantidadeSaida = parseInt(quantidade);
            
            if (quantidadeSaida > estoqueAtual) {
                showError(`Quantidade de saída (${quantidadeSaida}) não pode ser maior que o estoque atual (${estoqueAtual})`);
                quantidadeInput.focus();
                return false;
            }
        }

        return true;
    }

    // Função global para excluir produto (chamada pelo onclick)
    window.excluirProduto = async function(codigo) {
        if (!confirm('Tem certeza que deseja excluir este produto do estoque?')) {
            return;
        }

        try {
            const response = await fetch('api/products.php?action=delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ codigo: codigo })
            });

            const result = await response.json();

            if (result.success) {
                showSuccess('Produto excluído com sucesso!');
                carregarProdutos();
            } else {
                showError(result.message || 'Erro ao excluir produto');
            }
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            showError('Erro de conexão ao excluir produto');
        }
    };

    function showLoading(show) {
        if (show) {
            loading.style.display = 'flex';
            stockTable.style.display = 'none';
            emptyState.style.display = 'none';
        } else {
            loading.style.display = 'none';
            stockTable.style.display = 'table';
        }
    }

    function showEmptyState() {
        stockTable.style.display = 'none';
        emptyState.style.display = 'flex';
    }

    function hideEmptyState() {
        emptyState.style.display = 'none';
        stockTable.style.display = 'table';
    }

    function showError(message) {
        // Simple alert for now - could be replaced with a toast notification
        alert('Erro: ' + message);
    }

    function showSuccess(message) {
        // Simple alert for now - could be replaced with a toast notification
        alert('Sucesso: ' + message);
    }

    // Funções do histórico de movimentações
    let produtoAtualHistorico = null;
    let movimentacoesFiltradas = [];

    function abrirHistoricoProduto(produto) {
        produtoAtualHistorico = produto;
        
        // Preencher informações do produto
        produtoNome.textContent = produto.nome || 'N/A';
        produtoCodigo.textContent = produto.codigo || 'N/A';
        estoqueAtualHistorico.textContent = produto.estoque_atual || 0;
        estoqueAtualHistorico.className = `summary-value ${getEstoqueClass(produto.estoque_atual)}`;
        totalEntradasHistorico.textContent = produto.total_entrada || 0;
        totalSaidasHistorico.textContent = produto.total_saida || 0;
        ultimaMovimentacaoHistorico.textContent = formatarData(produto.ultima_movimentacao) || 'Nunca';
        
        // Limpar filtros
        limparFiltros();
        
        // Abrir modal
        modalHistoricoOverlay.classList.add('show');
        
        // Carregar histórico
        carregarHistoricoMovimentacoes(produto.id);
    }

    function fecharModalHistorico() {
        modalHistoricoOverlay.classList.remove('show');
        produtoAtualHistorico = null;
        movimentacoesFiltradas = [];
    }

    async function carregarHistoricoMovimentacoes(produtoId) {
        try {
            showHistoryLoading(true);
            
            const response = await fetch(`api/products.php?action=historico_movimentacoes&produto_id=${produtoId}`);
            const result = await response.json();
            
            if (result.success) {
                movimentacoesFiltradas = result.data || [];
                renderizarHistorico();
            } else {
                showError('Erro ao carregar histórico: ' + (result.message || 'Erro desconhecido'));
                showHistoryEmptyState();
            }
        } catch (error) {
            console.error('Erro ao carregar histórico:', error);
            showError('Erro de conexão ao carregar histórico');
            showHistoryEmptyState();
        } finally {
            showHistoryLoading(false);
        }
    }

    function renderizarHistorico() {
        if (movimentacoesFiltradas.length === 0) {
            showHistoryEmptyState();
            return;
        }

        hideHistoryEmptyState();
        
        const tbody = historyTbody;
        tbody.innerHTML = '';

        movimentacoesFiltradas.forEach(movimentacao => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatarData(movimentacao.data_movimentacao) || 'N/A'}</td>
                <td>
                    <span class="movement-badge ${movimentacao.tipo}">
                        ${movimentacao.tipo === 'entrada' ? 
                            '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 14l5-5 5 5z"/></svg>' : 
                            '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>'
                        }
                        ${movimentacao.tipo === 'entrada' ? 'Entrada' : 'Saída'}
                    </span>
                </td>
                <td class="font-weight-bold ${movimentacao.tipo === 'entrada' ? 'text-success' : 'text-error'}">
                    ${movimentacao.tipo === 'entrada' ? '+' : '-'}${movimentacao.quantidade}
                </td>
                <td class="font-weight-bold">${movimentacao.estoque_apos || 'N/A'}</td>
                <td>${movimentacao.observacoes || '-'}</td>
            `;
            tbody.appendChild(row);
        });
    }

    function aplicarFiltros() {
        if (!produtoAtualHistorico) return;
        
        const tipo = filtroTipo.value;
        const dataInicio = filtroDataInicio.value;
        const dataFim = filtroDataFim.value;
        
        // Construir URL com filtros
        let url = `api/products.php?action=historico_movimentacoes&produto_id=${produtoAtualHistorico.id}`;
        
        if (tipo) url += `&tipo=${encodeURIComponent(tipo)}`;
        if (dataInicio) url += `&data_inicio=${encodeURIComponent(dataInicio)}`;
        if (dataFim) url += `&data_fim=${encodeURIComponent(dataFim)}`;
        
        // Carregar com filtros
        carregarHistoricoComFiltros(url);
    }

    async function carregarHistoricoComFiltros(url) {
        try {
            showHistoryLoading(true);
            
            const response = await fetch(url);
            const result = await response.json();
            
            if (result.success) {
                movimentacoesFiltradas = result.data || [];
                renderizarHistorico();
            } else {
                showError('Erro ao aplicar filtros: ' + (result.message || 'Erro desconhecido'));
                showHistoryEmptyState();
            }
        } catch (error) {
            console.error('Erro ao aplicar filtros:', error);
            showError('Erro de conexão ao aplicar filtros');
            showHistoryEmptyState();
        } finally {
            showHistoryLoading(false);
        }
    }

    function limparFiltros() {
        filtroTipo.value = '';
        filtroDataInicio.value = '';
        filtroDataFim.value = '';
        
        if (produtoAtualHistorico) {
            carregarHistoricoMovimentacoes(produtoAtualHistorico.id);
        }
    }

    function showHistoryLoading(show) {
        if (show) {
            historyLoading.style.display = 'flex';
            document.querySelector('.history-table').style.display = 'none';
            historyEmptyState.style.display = 'none';
        } else {
            historyLoading.style.display = 'none';
            document.querySelector('.history-table').style.display = 'table';
        }
    }

    function showHistoryEmptyState() {
        document.querySelector('.history-table').style.display = 'none';
        historyEmptyState.style.display = 'flex';
    }

    function hideHistoryEmptyState() {
        historyEmptyState.style.display = 'none';
        document.querySelector('.history-table').style.display = 'table';
    }

    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1024) {
            sidebar.classList.remove('open');
            overlay.classList.remove('show');
        }
    });
});