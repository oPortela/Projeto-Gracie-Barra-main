USE GRACIEBARRA;

-- Adicionar coluna para data de alteração de senha se não existir
ALTER TABLE USUARIOS 
ADD COLUMN IF NOT EXISTS data_alteracao DATETIME NULL COMMENT 'Data da última alteração de senha';

-- Criar tabela de log de alterações se não existir
CREATE TABLE IF NOT EXISTS log_alteracoes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT NOT NULL,
    acao VARCHAR(50) NOT NULL,
    data_acao DATETIME NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    FOREIGN KEY (usuario_id) REFERENCES USUARIOS(codusur) ON DELETE CASCADE,
    INDEX idx_usuario_id (usuario_id),
    INDEX idx_data_acao (data_acao),
    INDEX idx_acao (acao)
) COMMENT 'Log de alterações realizadas pelos usuários';

-- Atualizar estrutura da tabela usuarios para usar 'id' como referência padrão
-- (Opcional: criar uma view para compatibilidade)
CREATE OR REPLACE VIEW usuarios_view AS
SELECT 
    codusur as id,
    nome,
    cpf,
    data_cadastro,
    usuario,
    senha,
    FUNCAO as funcao,
    ativo,
    ULTIMO_LOGIN as ultimo_login,
    data_alteracao
FROM USUARIOS;

COMMIT;