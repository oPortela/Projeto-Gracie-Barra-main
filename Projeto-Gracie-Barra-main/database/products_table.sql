-- Tabela de produtos para o sistema de vendas
CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL UNIQUE,
  `name` varchar(255) NOT NULL,
  `description` text,
  `brand` varchar(100),
  `category` varchar(100),
  `unit` varchar(20) NOT NULL DEFAULT 'UN',
  `price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `cost_price` decimal(10,2) DEFAULT 0.00,
  `stock_quantity` int(11) NOT NULL DEFAULT 0,
  `min_stock` int(11) DEFAULT 0,
  `available_for_sale` tinyint(1) NOT NULL DEFAULT 1,
  `image_url` varchar(500),
  `barcode` varchar(100),
  `weight` decimal(8,3) DEFAULT 0.000,
  `dimensions` varchar(100),
  `status` enum('Ativo','Inativo','Descontinuado') NOT NULL DEFAULT 'Ativo',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_code` (`code`),
  KEY `idx_name` (`name`),
  KEY `idx_brand` (`brand`),
  KEY `idx_category` (`category`),
  KEY `idx_available_for_sale` (`available_for_sale`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir produtos de exemplo
INSERT IGNORE INTO products (code, name, description, brand, category, unit, price, cost_price, stock_quantity, available_for_sale, image_url, barcode) VALUES
('469', 'Processador Intel Core i9 9400H', 'Processador Intel Core i9 9400H de alta performance para gaming e aplicações profissionais', 'INTEL', 'Processadores', 'UN', 1987.45, 1500.00, 15, 1, 'https://via.placeholder.com/200x200/0066cc/ffffff?text=Intel+i9', '7449125368793'),
('471', 'Processador AMD Ryzen 7 5800X', 'Processador AMD Ryzen 7 5800X com 8 núcleos e 16 threads', 'AMD', 'Processadores', 'UN', 962.14, 750.00, 8, 1, 'https://via.placeholder.com/200x200/ff6600/ffffff?text=AMD+Ryzen', '7494125368793'),
('502', 'Processador Intel Core i3-13900k', 'Processador Intel Core i3 13ª geração com tecnologia avançada', 'INTEL', 'Processadores', 'UN', 689.99, 520.00, 12, 1, 'https://via.placeholder.com/200x200/0066cc/ffffff?text=Intel+i3', '7449125368793'),
('101', 'Placa de Vídeo RTX 4080', 'Placa de vídeo NVIDIA GeForce RTX 4080 16GB GDDR6X', 'NVIDIA', 'Placas de Vídeo', 'UN', 4599.99, 3800.00, 5, 1, 'https://via.placeholder.com/200x200/00cc00/ffffff?text=RTX+4080', '1234567890123'),
('102', 'Memória RAM DDR4 16GB', 'Memória RAM DDR4 16GB 3200MHz Corsair Vengeance', 'CORSAIR', 'Memórias', 'UN', 299.99, 220.00, 25, 1, 'https://via.placeholder.com/200x200/cc0000/ffffff?text=RAM+16GB', '2345678901234'),
('103', 'SSD NVMe 1TB Samsung', 'SSD NVMe M.2 1TB Samsung 980 PRO', 'SAMSUNG', 'Armazenamento', 'UN', 599.99, 450.00, 18, 1, 'https://via.placeholder.com/200x200/6600cc/ffffff?text=SSD+1TB', '3456789012345'),
('104', 'Placa Mãe ASUS ROG', 'Placa Mãe ASUS ROG Strix B550-F Gaming WiFi', 'ASUS', 'Placas Mãe', 'UN', 899.99, 680.00, 7, 1, 'https://via.placeholder.com/200x200/cc6600/ffffff?text=ASUS+ROG', '4567890123456'),
('105', 'Fonte 750W Modular', 'Fonte de Alimentação 750W 80 Plus Gold Modular', 'CORSAIR', 'Fontes', 'UN', 449.99, 320.00, 12, 1, 'https://via.placeholder.com/200x200/666666/ffffff?text=Fonte+750W', '5678901234567');

-- Tabela de vendas
CREATE TABLE IF NOT EXISTS `sales` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sale_number` varchar(50) NOT NULL UNIQUE,
  `client_id` int(11),
  `client_name` varchar(255) NOT NULL,
  `client_document` varchar(20),
  `seller_id` int(11),
  `seller_name` varchar(255),
  `sale_date` date NOT NULL,
  `subtotal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `discount_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `freight_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `insurance_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `other_expenses` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `payment_method` varchar(100),
  `payment_terms` varchar(100),
  `freight_type` enum('Por conta','CIF','FOB') DEFAULT 'Por conta',
  `carrier` varchar(255),
  `observations` text,
  `status` enum('Pendente','Confirmada','Cancelada','Entregue') NOT NULL DEFAULT 'Pendente',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sale_number` (`sale_number`),
  KEY `idx_client_id` (`client_id`),
  KEY `idx_sale_date` (`sale_date`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de itens da venda
CREATE TABLE IF NOT EXISTS `sale_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sale_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `product_code` varchar(50) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `quantity` decimal(10,3) NOT NULL DEFAULT 1.000,
  `unit_price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `discount_percent` decimal(5,2) NOT NULL DEFAULT 0.00,
  `discount_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sale_id` (`sale_id`),
  KEY `idx_product_id` (`product_id`),
  FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de parcelas da venda
CREATE TABLE IF NOT EXISTS `sale_installments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sale_id` int(11) NOT NULL,
  `installment_number` int(11) NOT NULL,
  `due_date` date NOT NULL,
  `amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('Pendente','Pago','Vencido') NOT NULL DEFAULT 'Pendente',
  `payment_date` date NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sale_id` (`sale_id`),
  KEY `idx_due_date` (`due_date`),
  KEY `idx_status` (`status`),
  FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;