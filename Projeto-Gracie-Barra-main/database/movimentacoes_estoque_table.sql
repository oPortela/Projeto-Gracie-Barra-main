USE GRACIEBARRA;

-- Criar tabela de movimentações de estoque
CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
    id INT PRIMARY KEY AUTO_INCREMENT,
    produto_id INT NOT NULL,
    tipo ENUM('entrada', 'saida') NOT NULL,
    quantidade INT NOT NULL,
    data_movimentacao DATE NOT NULL,
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (produto_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_produto_id (produto_id),
    INDEX idx_tipo (tipo),
    INDEX idx_data_movimentacao (data_movimentacao)
) COMMENT 'Tabela para controle de movimentações de estoque (entradas e saídas)';

-- Inserir algumas movimentações de exemplo (opcional)
-- INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, data_movimentacao, observacoes) VALUES
-- (1, 'entrada', 100, '2024-01-15', 'Compra inicial'),
-- (1, 'saida', 20, '2024-01-20', 'Venda para cliente'),
-- (2, 'entrada', 50, '2024-01-18', 'Reposição de estoque'),
-- (2, 'saida', 5, '2024-01-22', 'Venda balcão');

COMMIT;