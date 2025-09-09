<?php
// Headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

try {
    require_once __DIR__ . '/connection.php';
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erro de conexão com banco de dados: ' . $e->getMessage()]);
    exit;
}

// Função para validar dados do produto
function validateProductData($data) {
    $errors = [];
    
    if (empty($data['code'])) {
        $errors[] = 'Código do produto é obrigatório';
    }
    
    if (empty($data['name'])) {
        $errors[] = 'Nome do produto é obrigatório';
    }
    
    if (empty($data['unit'])) {
        $errors[] = 'Unidade é obrigatória';
    }
    
    if (!isset($data['price']) || !is_numeric($data['price']) || $data['price'] < 0) {
        $errors[] = 'Preço deve ser um valor válido';
    }
    
    if (!isset($data['stock_quantity']) || !is_numeric($data['stock_quantity']) || $data['stock_quantity'] < 0) {
        $errors[] = 'Quantidade em estoque deve ser um valor válido';
    }
    
    return $errors;
}

// Função para formatar dados do produto
function formatProductData($data) {
    return [
        'code' => trim($data['code'] ?? ''),
        'name' => trim($data['name'] ?? ''),
        'description' => trim($data['description'] ?? ''),
        'brand' => trim($data['brand'] ?? ''),
        'category' => trim($data['category'] ?? ''),
        'unit' => trim($data['unit'] ?? 'UN'),
        'price' => floatval($data['price'] ?? 0),
        'cost_price' => floatval($data['cost_price'] ?? 0),
        'stock_quantity' => intval($data['stock_quantity'] ?? 0),
        'min_stock' => intval($data['min_stock'] ?? 0),
        'available_for_sale' => isset($data['available_for_sale']) ? intval($data['available_for_sale']) : 1,
        'image_url' => trim($data['image_url'] ?? ''),
        'barcode' => trim($data['barcode'] ?? ''),
        'weight' => floatval($data['weight'] ?? 0),
        'dimensions' => trim($data['dimensions'] ?? ''),
        'status' => $data['status'] ?? 'Ativo'
    ];
}

// Determinar ação
$action = $_GET['action'] ?? $_POST['action'] ?? '';

try {
    switch ($action) {
        case 'list':
            // Parâmetros de paginação e filtros
            $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
            $limit = isset($_GET['limit']) ? max(1, min(100, (int)$_GET['limit'])) : 25;
            $search = isset($_GET['search']) ? trim($_GET['search']) : '';
            $sortColumn = isset($_GET['sort']) ? $_GET['sort'] : 'id';
            $sortDirection = isset($_GET['direction']) && $_GET['direction'] === 'desc' ? 'DESC' : 'ASC';
            
            // Validar coluna de ordenação
            $allowedSortColumns = ['id', 'code', 'name', 'brand', 'category', 'price', 'stock_quantity', 'status'];
            if (!in_array($sortColumn, $allowedSortColumns)) {
                $sortColumn = 'id';
            }
            
            // Construir query base
            $whereClause = '';
            $params = [];
            $types = '';
            
            // Filtro de busca
            if (!empty($search)) {
                $whereClause = " WHERE (name LIKE ? OR code LIKE ? OR brand LIKE ?)";
                $searchTerm = "%{$search}%";
                $params = [$searchTerm, $searchTerm, $searchTerm];
                $types = 'sss';
            }
            
            // Contar total de registros
            $countQuery = "SELECT COUNT(*) as total FROM products" . $whereClause;
            $countStmt = $conn->prepare($countQuery);
            if (!empty($params)) {
                $countStmt->bind_param($types, ...$params);
            }
            $countStmt->execute();
            $countResult = $countStmt->get_result();
            $totalRecords = $countResult->fetch_assoc()['total'];
            
            // Calcular offset
            $offset = ($page - 1) * $limit;
            
            // Query principal com paginação
            $query = "
                SELECT id, code, name, description, brand, category, unit, price, cost_price, 
                       stock_quantity, min_stock, available_for_sale, image_url, barcode, 
                       weight, dimensions, status, created_at, updated_at 
                FROM products 
                {$whereClause}
                ORDER BY {$sortColumn} {$sortDirection}
                LIMIT ? OFFSET ?
            ";
            
            $stmt = $conn->prepare($query);
            
            // Bind parameters
            if (!empty($params)) {
                $params[] = $limit;
                $params[] = $offset;
                $types .= 'ii';
                $stmt->bind_param($types, ...$params);
            } else {
                $stmt->bind_param('ii', $limit, $offset);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            
            $products = [];
            while ($row = $result->fetch_assoc()) {
                $products[] = [
                    'id' => (int)$row['id'],
                    'code' => $row['code'],
                    'name' => $row['name'],
                    'description' => $row['description'],
                    'brand' => $row['brand'],
                    'category' => $row['category'],
                    'unit' => $row['unit'],
                    'price' => (float)$row['price'],
                    'cost_price' => (float)$row['cost_price'],
                    'stock_quantity' => (int)$row['stock_quantity'],
                    'min_stock' => (int)$row['min_stock'],
                    'available_for_sale' => (bool)$row['available_for_sale'],
                    'image_url' => $row['image_url'],
                    'barcode' => $row['barcode'],
                    'weight' => (float)$row['weight'],
                    'dimensions' => $row['dimensions'],
                    'status' => $row['status'],
                    'created_at' => $row['created_at'],
                    'updated_at' => $row['updated_at']
                ];
            }
            
            // Calcular informações de paginação
            $totalPages = ceil($totalRecords / $limit);
            
            echo json_encode([
                'success' => true,
                'products' => $products,
                'pagination' => [
                    'currentPage' => $page,
                    'totalPages' => $totalPages,
                    'totalRecords' => (int)$totalRecords,
                    'recordsPerPage' => $limit,
                    'hasNextPage' => $page < $totalPages,
                    'hasPrevPage' => $page > 1
                ]
            ]);
            break; 
           
        case 'get':
            // Obter produto específico
            $id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
            
            if ($id <= 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'ID do produto é obrigatório'
                ]);
                break;
            }
            
            $stmt = $conn->prepare("SELECT * FROM products WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Produto não encontrado'
                ]);
                break;
            }
            
            $product = $result->fetch_assoc();
            
            echo json_encode([
                'success' => true,
                'product' => [
                    'id' => (int)$product['id'],
                    'code' => $product['code'],
                    'name' => $product['name'],
                    'description' => $product['description'],
                    'brand' => $product['brand'],
                    'category' => $product['category'],
                    'unit' => $product['unit'],
                    'price' => (float)$product['price'],
                    'cost_price' => (float)$product['cost_price'],
                    'stock_quantity' => (int)$product['stock_quantity'],
                    'min_stock' => (int)$product['min_stock'],
                    'available_for_sale' => (bool)$product['available_for_sale'],
                    'image_url' => $product['image_url'],
                    'barcode' => $product['barcode'],
                    'weight' => (float)$product['weight'],
                    'dimensions' => $product['dimensions'],
                    'status' => $product['status'],
                    'created_at' => $product['created_at'],
                    'updated_at' => $product['updated_at']
                ]
            ]);
            break;       
     
        case 'create':
            // Criar novo produto
            $productData = formatProductData($_POST);
            $errors = validateProductData($productData);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se código já existe
            $stmt = $conn->prepare("SELECT id FROM products WHERE code = ?");
            $stmt->bind_param("s", $productData['code']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Código do produto já está em uso'
                ]);
                break;
            }
            
            // Inserir novo produto
            $stmt = $conn->prepare("
                INSERT INTO products (
                    code, name, description, brand, category, unit, price, cost_price, 
                    stock_quantity, min_stock, available_for_sale, image_url, barcode, 
                    weight, dimensions, status, created_at, updated_at
                ) VALUES (
                    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW()
                )
            ");
            
            $stmt->bind_param(
                "ssssssddiiisssds",
                $productData['code'],
                $productData['name'],
                $productData['description'],
                $productData['brand'],
                $productData['category'],
                $productData['unit'],
                $productData['price'],
                $productData['cost_price'],
                $productData['stock_quantity'],
                $productData['min_stock'],
                $productData['available_for_sale'],
                $productData['image_url'],
                $productData['barcode'],
                $productData['weight'],
                $productData['dimensions'],
                $productData['status']
            );
            
            if ($stmt->execute()) {
                $newId = $conn->insert_id;
                
                // Buscar o produto criado
                $stmt = $conn->prepare("SELECT * FROM products WHERE id = ?");
                $stmt->bind_param("i", $newId);
                $stmt->execute();
                $result = $stmt->get_result();
                $product = $result->fetch_assoc();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Produto criado com sucesso',
                    'product' => [
                        'id' => (int)$product['id'],
                        'code' => $product['code'],
                        'name' => $product['name'],
                        'price' => (float)$product['price'],
                        'stock_quantity' => (int)$product['stock_quantity']
                    ]
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao criar produto: ' . $conn->error
                ]);
            }
            break;     
       
        case 'update':
            // Atualizar produto existente
            $id = (int)($_POST['id'] ?? 0);
            $productData = formatProductData($_POST);
            $errors = validateProductData($productData);
            
            if ($id <= 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'ID do produto é obrigatório'
                ]);
                break;
            }
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se produto existe
            $stmt = $conn->prepare("SELECT id FROM products WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Produto não encontrado'
                ]);
                break;
            }
            
            // Verificar se código já existe (exceto para o próprio produto)
            $stmt = $conn->prepare("SELECT id FROM products WHERE code = ? AND id != ?");
            $stmt->bind_param("si", $productData['code'], $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Código do produto já está em uso por outro produto'
                ]);
                break;
            }
            
            // Atualizar produto
            $stmt = $conn->prepare("
                UPDATE products 
                SET code = ?, name = ?, description = ?, brand = ?, category = ?, unit = ?, 
                    price = ?, cost_price = ?, stock_quantity = ?, min_stock = ?, 
                    available_for_sale = ?, image_url = ?, barcode = ?, weight = ?, 
                    dimensions = ?, status = ?, updated_at = NOW()
                WHERE id = ?
            ");
            
            $stmt->bind_param(
                "ssssssddiiisssdsi",
                $productData['code'],
                $productData['name'],
                $productData['description'],
                $productData['brand'],
                $productData['category'],
                $productData['unit'],
                $productData['price'],
                $productData['cost_price'],
                $productData['stock_quantity'],
                $productData['min_stock'],
                $productData['available_for_sale'],
                $productData['image_url'],
                $productData['barcode'],
                $productData['weight'],
                $productData['dimensions'],
                $productData['status'],
                $id
            );
            
            if ($stmt->execute()) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Produto atualizado com sucesso'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao atualizar produto: ' . $conn->error
                ]);
            }
            break;  
          
        case 'delete':
            // Excluir produto
            $input = json_decode(file_get_contents('php://input'), true);
            $codigo = $input['codigo'] ?? $_POST['codigo'] ?? '';
            $id = (int)($_POST['id'] ?? 0);
            
            if (empty($codigo) && $id <= 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Código ou ID do produto é obrigatório'
                ]);
                break;
            }
            
            // Verificar se produto existe
            if (!empty($codigo)) {
                $stmt = $conn->prepare("SELECT id, name FROM products WHERE code = ?");
                $stmt->bind_param("s", $codigo);
            } else {
                $stmt = $conn->prepare("SELECT id, name FROM products WHERE id = ?");
                $stmt->bind_param("i", $id);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Produto não encontrado'
                ]);
                break;
            }
            
            $product = $result->fetch_assoc();
            $productId = $product['id'];
            
            // Excluir produto
            $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
            $stmt->bind_param("i", $productId);
            
            if ($stmt->execute()) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Produto "' . $product['name'] . '" excluído com sucesso'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao excluir produto: ' . $conn->error
                ]);
            }
            break;

        case 'list_stock':
            // Listar produtos com informações de estoque
            $search = isset($_GET['search']) ? trim($_GET['search']) : '';
            
            $whereClause = '';
            $params = [];
            $types = '';
            
            if (!empty($search)) {
                $whereClause = " WHERE (p.name LIKE ? OR p.code LIKE ?)";
                $searchTerm = "%{$search}%";
                $params = [$searchTerm, $searchTerm];
                $types = 'ss';
            }
            
            $query = "
                SELECT 
                    p.id,
                    p.code as codigo,
                    p.name as nome,
                    p.stock_quantity as estoque_atual,
                    COALESCE(SUM(CASE WHEN m.tipo = 'entrada' THEN m.quantidade ELSE 0 END), 0) as total_entrada,
                    COALESCE(SUM(CASE WHEN m.tipo = 'saida' THEN m.quantidade ELSE 0 END), 0) as total_saida,
                    MAX(m.data_movimentacao) as ultima_movimentacao
                FROM products p
                LEFT JOIN movimentacoes_estoque m ON p.id = m.produto_id
                {$whereClause}
                GROUP BY p.id, p.code, p.name, p.stock_quantity
                ORDER BY p.name ASC
            ";
            
            $stmt = $conn->prepare($query);
            if (!empty($params)) {
                $stmt->bind_param($types, ...$params);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            
            $produtos = [];
            while ($row = $result->fetch_assoc()) {
                $produtos[] = [
                    'id' => (int)$row['id'],
                    'codigo' => $row['codigo'],
                    'nome' => $row['nome'],
                    'estoque_atual' => (int)$row['estoque_atual'],
                    'total_entrada' => (int)$row['total_entrada'],
                    'total_saida' => (int)$row['total_saida'],
                    'ultima_movimentacao' => $row['ultima_movimentacao']
                ];
            }
            
            echo json_encode([
                'success' => true,
                'data' => $produtos
            ]);
            break;

        case 'get_by_code':
            // Buscar produto por código
            $codigo = $_GET['codigo'] ?? '';
            
            if (empty($codigo)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Código do produto é obrigatório'
                ]);
                break;
            }
            
            $stmt = $conn->prepare("SELECT id, code, name, stock_quantity as estoque_atual FROM products WHERE code = ?");
            $stmt->bind_param("s", $codigo);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Produto não encontrado'
                ]);
                break;
            }
            
            $product = $result->fetch_assoc();
            
            echo json_encode([
                'success' => true,
                'data' => [
                    'id' => (int)$product['id'],
                    'codigo' => $product['code'],
                    'nome' => $product['name'],
                    'estoque_atual' => (int)$product['estoque_atual']
                ]
            ]);
            break;

        case 'movimentacao':
            // Registrar movimentação de estoque
            $cod_produto = trim($_POST['cod_produto'] ?? '');
            $tipo_movimentacao = $_POST['tipo_movimentacao'] ?? '';
            $quantidade = (int)($_POST['quantidade'] ?? 0);
            $data_movimentacao = $_POST['data_movimentacao'] ?? '';
            $observacoes = trim($_POST['observacoes'] ?? '');
            
            // Validações
            if (empty($cod_produto)) {
                echo json_encode(['success' => false, 'message' => 'Código do produto é obrigatório']);
                break;
            }
            
            if (!in_array($tipo_movimentacao, ['entrada', 'saida'])) {
                echo json_encode(['success' => false, 'message' => 'Tipo de movimentação inválido']);
                break;
            }
            
            if ($quantidade <= 0) {
                echo json_encode(['success' => false, 'message' => 'Quantidade deve ser maior que zero']);
                break;
            }
            
            if (empty($data_movimentacao)) {
                echo json_encode(['success' => false, 'message' => 'Data é obrigatória']);
                break;
            }
            
            // Buscar produto
            $stmt = $conn->prepare("SELECT id, name, stock_quantity FROM products WHERE code = ?");
            $stmt->bind_param("s", $cod_produto);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode(['success' => false, 'message' => 'Produto não encontrado']);
                break;
            }
            
            $produto = $result->fetch_assoc();
            $produto_id = $produto['id'];
            $estoque_atual = (int)$produto['stock_quantity'];
            
            // Validar saída
            if ($tipo_movimentacao === 'saida' && $quantidade > $estoque_atual) {
                echo json_encode([
                    'success' => false, 
                    'message' => "Quantidade de saída ($quantidade) maior que estoque atual ($estoque_atual)"
                ]);
                break;
            }
            
            // Iniciar transação
            $conn->begin_transaction();
            
            try {
                // Criar tabela de movimentações se não existir
                $conn->query("
                    CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
                        id INT PRIMARY KEY AUTO_INCREMENT,
                        produto_id INT NOT NULL,
                        tipo ENUM('entrada', 'saida') NOT NULL,
                        quantidade INT NOT NULL,
                        data_movimentacao DATE NOT NULL,
                        observacoes TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (produto_id) REFERENCES products(id) ON DELETE CASCADE
                    )
                ");
                
                // Registrar movimentação
                $stmt = $conn->prepare("
                    INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, data_movimentacao, observacoes) 
                    VALUES (?, ?, ?, ?, ?)
                ");
                $stmt->bind_param("isiss", $produto_id, $tipo_movimentacao, $quantidade, $data_movimentacao, $observacoes);
                $stmt->execute();
                
                // Atualizar estoque do produto
                $novo_estoque = $tipo_movimentacao === 'entrada' 
                    ? $estoque_atual + $quantidade 
                    : $estoque_atual - $quantidade;
                
                $stmt = $conn->prepare("UPDATE products SET stock_quantity = ?, updated_at = NOW() WHERE id = ?");
                $stmt->bind_param("ii", $novo_estoque, $produto_id);
                $stmt->execute();
                
                $conn->commit();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Movimentação registrada com sucesso',
                    'data' => [
                        'produto' => $produto['name'],
                        'tipo' => $tipo_movimentacao,
                        'quantidade' => $quantidade,
                        'estoque_anterior' => $estoque_atual,
                        'estoque_atual' => $novo_estoque
                    ]
                ]);
                
            } catch (Exception $e) {
                $conn->rollback();
                echo json_encode(['success' => false, 'message' => 'Erro ao registrar movimentação: ' . $e->getMessage()]);
            }
            break;

        case 'historico_movimentacoes':
            // Buscar histórico de movimentações de um produto
            $produto_id = (int)($_GET['produto_id'] ?? 0);
            $tipo = $_GET['tipo'] ?? '';
            $data_inicio = $_GET['data_inicio'] ?? '';
            $data_fim = $_GET['data_fim'] ?? '';
            
            if ($produto_id <= 0) {
                echo json_encode(['success' => false, 'message' => 'ID do produto é obrigatório']);
                break;
            }
            
            // Verificar se produto existe
            $stmt = $conn->prepare("SELECT id, name FROM products WHERE id = ?");
            $stmt->bind_param("i", $produto_id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode(['success' => false, 'message' => 'Produto não encontrado']);
                break;
            }
            
            // Construir query com filtros
            $whereClause = "WHERE m.produto_id = ?";
            $params = [$produto_id];
            $types = 'i';
            
            if (!empty($tipo) && in_array($tipo, ['entrada', 'saida'])) {
                $whereClause .= " AND m.tipo = ?";
                $params[] = $tipo;
                $types .= 's';
            }
            
            if (!empty($data_inicio)) {
                $whereClause .= " AND m.data_movimentacao >= ?";
                $params[] = $data_inicio;
                $types .= 's';
            }
            
            if (!empty($data_fim)) {
                $whereClause .= " AND m.data_movimentacao <= ?";
                $params[] = $data_fim;
                $types .= 's';
            }
            
            // Query para buscar movimentações com estoque após cada movimentação
            $query = "
                SELECT 
                    m.id,
                    m.tipo,
                    m.quantidade,
                    m.data_movimentacao,
                    m.observacoes,
                    m.created_at,
                    -- Calcular estoque após esta movimentação baseado no estoque atual
                    -- e subtraindo/somando as movimentações posteriores
                    (
                        SELECT p.stock_quantity - 
                        COALESCE(SUM(
                            CASE 
                                WHEN m2.tipo = 'entrada' THEN m2.quantidade 
                                WHEN m2.tipo = 'saida' THEN -m2.quantidade 
                                ELSE 0 
                            END
                        ), 0)
                        FROM movimentacoes_estoque m2 
                        WHERE m2.produto_id = m.produto_id 
                        AND (m2.created_at > m.created_at OR (m2.created_at = m.created_at AND m2.id > m.id))
                    ) as estoque_apos
                FROM movimentacoes_estoque m
                JOIN products p ON m.produto_id = p.id
                {$whereClause}
                ORDER BY m.data_movimentacao DESC, m.created_at DESC, m.id DESC
            ";
            
            $stmt = $conn->prepare($query);
            if (!empty($params)) {
                $stmt->bind_param($types, ...$params);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            
            $movimentacoes = [];
            while ($row = $result->fetch_assoc()) {
                $movimentacoes[] = [
                    'id' => (int)$row['id'],
                    'tipo' => $row['tipo'],
                    'quantidade' => (int)$row['quantidade'],
                    'data_movimentacao' => $row['data_movimentacao'],
                    'observacoes' => $row['observacoes'],
                    'estoque_apos' => (int)$row['estoque_apos'],
                    'created_at' => $row['created_at']
                ];
            }
            
            echo json_encode([
                'success' => true,
                'data' => $movimentacoes,
                'total' => count($movimentacoes)
            ]);
            break;
            
        default:
            echo json_encode([
                'success' => false,
                'message' => 'Ação não especificada ou inválida'
            ]);
            break;
    }
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro interno do servidor: ' . $e->getMessage()
    ]);
}

$conn->close();
?>