-- Script para corrigir permissões do usuário admin
USE GRACIEBARRA;

-- Verificar estrutura da tabela
DESCRIBE USUARIOS;

-- Atualizar todos os usuários admin/administrador com permissões completas
UPDATE USUARIOS SET 
    permissoes = JSON_OBJECT(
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
    ),
    FUNCAO = 'administrador',
    status = 'Ativo'
WHERE FUNCAO IN ('admin', 'administrador') OR usuario = 'admin';

-- Verificar se a atualização funcionou
SELECT codusur, usuario, nome, FUNCAO, permissoes, status 
FROM USUARIOS 
WHERE FUNCAO IN ('admin', 'administrador') OR usuario = 'admin';

COMMIT;