USE GRACIEBARRA;

CREATE TABLE USUARIOS (
	codusur int primary key not null auto_increment,
    nome varchar(100) not null,
    cpf varchar(11) not null unique,
    data_cadastro DATETIME not null,
    usuario varchar(30) not null,
    senha varchar(255) not null,
    FUNCAO ENUM('admin', 'usuario', 'gerente') DEFAULT 'usuario',
    ativo boolean DEFAULT TRUE,
    ULTIMO_LOGIN datetime
);

CREATE INDEX idx_usuario ON USUARIOS (USUARIO);
CREATE INDEX idx_usuario_email ON USUARIOS (EMAIL); 
COMMIT;

ALTER TABLE USUARIOS 
ADD COLUMN IF NOT EXISTS email VARCHAR(100) UNIQUE,
ADD COLUMN IF NOT EXISTS telefone VARCHAR(20),
ADD COLUMN IF NOT EXISTS permissoes JSON;