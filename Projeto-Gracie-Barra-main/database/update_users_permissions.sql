-- Atualização da tabela de usuários para suportar sistema de permissões
USE GRACIEBARRA;

alter table usuarios
drop column permissoes;

-- Adicionar colunas necessárias se não existirem
ALTER TABLE USUARIOS 
ADD COLUMN IF NOT EXISTS email VARCHAR(100) UNIQUE,
ADD COLUMN IF NOT EXISTS telefone VARCHAR(20),
ADD COLUMN IF NOT EXISTS permissoes JSON,
ADD COLUMN IF NOT EXISTS status ENUM('Ativo', 'Inativo', 'Bloqueado') DEFAULT 'Ativo',
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Atualizar enum de funções para incluir novos tipos
ALTER TABLE USUARIOS 
MODIFY COLUMN FUNCAO ENUM('administrador', 'vendedor', 'costureira', 'estoquista', 'financeiro', 'gerente', 'admin', 'usuario') DEFAULT 'usuario';

-- Criar tabela de permissões (opcional, para controle mais granular)
CREATE TABLE IF NOT EXISTS permissoes_sistema (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL UNIQUE,
    descricao TEXT,
    modulo VARCHAR(30),
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir permissões básicas do sistema
INSERT IGNORE INTO permissoes_sistema (nome, descricao, modulo) VALUES
('dashboard', 'Acesso ao painel principal', 'dashboard'),
('cadastros', 'Acesso ao módulo de cadastros', 'cadastros'),
('funcionarios', 'Gerenciar funcionários', 'cadastros'),
('clientes', 'Gerenciar clientes', 'cadastros'),
('fornecedores', 'Gerenciar fornecedores', 'cadastros'),
('usuarios', 'Gerenciar usuários do sistema', 'cadastros'),
('estoque', 'Acesso ao módulo de estoque', 'estoque'),
('produtos', 'Cadastrar e editar produtos', 'estoque'),
('consultar-estoque', 'Visualizar estoque atual', 'estoque'),
('movimentacao', 'Registrar movimentações de estoque', 'estoque'),
('baixa-estoque', 'Dar baixa em produtos', 'estoque'),
('vendas', 'Acesso ao módulo de vendas', 'vendas'),
('nova-venda', 'Registrar novas vendas', 'vendas'),
('consultar-vendas', 'Visualizar vendas realizadas', 'vendas'),
('relatorios', 'Gerar relatórios de vendas', 'vendas'),
('financeiro', 'Controle financeiro', 'vendas'),
('configuracoes', 'Configurações do sistema', 'sistema');

SET SQL_SAFE_UPDATES=0;

-- Atualizar usuários existentes com permissões padrão baseadas na função
UPDATE USUARIOS SET 
    permissoes = CASE 
        WHEN FUNCAO IN ('admin', 'administrador') THEN JSON_OBJECT(
            'dashboard', true,
            'cadastros', true,
            'funcionarios', true,
            'clientes', true,
            'fornecedores', true,
            'usuarios', true,
            'estoque', true,
            'produtos', true,
            'consultar-estoque', true,
            'movimentacao', true,
            'baixa-estoque', true,
            'vendas', true,
            'nova-venda', true,
            'consultar-vendas', true,
            'relatorios', true,
            'financeiro', true,
            'configuracoes', true
        )
        WHEN FUNCAO = 'gerente' THEN JSON_OBJECT(
            'dashboard', true,
            'cadastros', true,
            'funcionarios', true,
            'clientes', true,
            'estoque', true,
            'produtos', true,
            'consultar-estoque', true,
            'movimentacao', true,
            'vendas', true,
            'nova-venda', true,
            'consultar-vendas', true,
            'relatorios', true,
            'financeiro', true
        )
        ELSE JSON_OBJECT(
            'dashboard', true,
            'consultar-estoque', true
        )
    END,
    status = 'Ativo'
WHERE permissoes IS NULL;

-- Normalizar função para administrador
UPDATE USUARIOS SET FUNCAO = 'administrador' WHERE FUNCAO = 'admin';

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_usuarios_funcao ON USUARIOS (FUNCAO);
CREATE INDEX IF NOT EXISTS idx_usuarios_status ON USUARIOS (status);
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON USUARIOS (email);

COMMIT;