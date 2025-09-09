-- Criação da tabela de funcionários
-- Execute este script no seu banco de dados MySQL

CREATE TABLE IF NOT EXISTS `employees` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL UNIQUE,
  `phone` varchar(20) NOT NULL,
  `position` varchar(100) NOT NULL,
  `department` varchar(100) NOT NULL,
  `salary` decimal(10,2) NOT NULL DEFAULT 0.00,
  `hire_date` date NOT NULL,
  `status` enum('Ativo','Inativo','Férias','Licença') NOT NULL DEFAULT 'Ativo',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email` (`email`),
  KEY `idx_name` (`name`),
  KEY `idx_department` (`department`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir dados de exemplo
INSERT INTO `employees` (`name`, `email`, `phone`, `position`, `department`, `salary`, `hire_date`, `status`) VALUES
('João Silva', 'joao.silva@graciebarra.com', '(11) 99999-9999', 'Instrutor', 'Ensino', 3500.00, '2023-01-15', 'Ativo'),
('Maria Santos', 'maria.santos@graciebarra.com', '(11) 88888-8888', 'Recepcionista', 'Administrativo', 2200.00, '2023-02-20', 'Ativo'),
('Pedro Oliveira', 'pedro.oliveira@graciebarra.com', '(11) 77777-7777', 'Gerente', 'Administrativo', 5500.00, '2022-11-10', 'Ativo'),
('Ana Costa', 'ana.costa@graciebarra.com', '(11) 66666-6666', 'Instrutora', 'Ensino', 3200.00, '2023-03-05', 'Ativo'),
('Carlos Mendes', 'carlos.mendes@graciebarra.com', '(11) 55555-5555', 'Auxiliar Administrativo', 'Administrativo', 1800.00, '2023-04-12', 'Ativo'),
('Fernanda Lima', 'fernanda.lima@graciebarra.com', '(11) 44444-4444', 'Coordenadora', 'Ensino', 4200.00, '2022-09-18', 'Ativo'),
('Roberto Alves', 'roberto.alves@graciebarra.com', '(11) 33333-3333', 'Zelador', 'Manutenção', 1600.00, '2023-05-08', 'Ativo'),
('Juliana Rocha', 'juliana.rocha@graciebarra.com', '(11) 22222-2222', 'Assistente Financeiro', 'Financeiro', 2800.00, '2023-01-30', 'Ativo');