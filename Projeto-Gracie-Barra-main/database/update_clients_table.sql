-- Script para atualizar a tabela de clientes
-- Execute este script para ajustar a estrutura da tabela para o sistema de clientes

-- Primeiro, vamos verificar se a tabela existe e fazer backup se necessário
-- CREATE TABLE clients_backup AS SELECT * FROM clients;

-- Alterar a estrutura da tabela clients para campos apropriados de cliente
ALTER TABLE clients 
DROP COLUMN IF EXISTS position,
DROP COLUMN IF EXISTS department,
DROP COLUMN IF EXISTS salary,
DROP COLUMN IF EXISTS hire_date;

-- Adicionar colunas específicas para clientes
ALTER TABLE clients 
ADD COLUMN IF NOT EXISTS cpf_cnpj VARCHAR(20) NOT NULL AFTER phone,
ADD COLUMN IF NOT EXISTS address TEXT NOT NULL AFTER cpf_cnpj,
ADD COLUMN IF NOT EXISTS registration_date DATE NOT NULL AFTER address;

-- Renomear hire_date para registration_date se existir
-- ALTER TABLE clients CHANGE hire_date registration_date DATE NOT NULL;

-- Adicionar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_clients_cpf_cnpj ON clients(cpf_cnpj);
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_name ON clients(name);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
CREATE INDEX IF NOT EXISTS idx_clients_registration_date ON clients(registration_date);

-- Inserir dados de exemplo se a tabela estiver vazia
INSERT IGNORE INTO clients (name, email, phone, cpf_cnpj, address, registration_date, status, created_at, updated_at) VALUES
('João Silva', 'joao.silva@email.com', '(11) 99999-9999', '123.456.789-00', 'Rua das Flores, 123 - São Paulo, SP', '2023-01-15', 'Ativo', NOW(), NOW()),
('Maria Santos', 'maria.santos@email.com', '(11) 88888-8888', '987.654.321-00', 'Av. Paulista, 456 - São Paulo, SP', '2023-02-20', 'Ativo', NOW(), NOW()),
('Pedro Oliveira Ltda', 'contato@pedrooliveira.com.br', '(11) 77777-7777', '12.345.678/0001-90', 'Rua do Comércio, 789 - São Paulo, SP', '2022-11-10', 'Ativo', NOW(), NOW());

-- Verificar a estrutura final da tabela
DESCRIBE clients;