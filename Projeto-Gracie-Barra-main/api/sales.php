<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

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

// Função para validar dados da venda
function validateSaleData($data) {
    $errors = [];
    
    if (empty($data['sale_number'])) {
        $errors[] = 'Número da venda é obrigatório';
    }
    
    if (empty($data['client_name'])) {
        $errors[] = 'Nome do cliente é obrigatório';
    }
    
    if (empty($data['sale_date'])) {
        $errors[] = 'Data da venda é obrigatória';
    }
    
    if (!isset($data['total_amount']) || !is_numeric($data['total_amount']) || $data['total_amount'] < 0) {
        $errors[] = 'Valor total deve ser um valor válido';
    }
    
    if (empty($data['items']) || !is_array($data['items'])) {
        $errors[] = 'A venda deve ter pelo menos um item';
    }
    
    return $errors;
}

// Função para formatar dados da venda
function formatSaleData($data) {
    return [
        'sale_number' => trim($data['sale_number']),
        'client_name' => trim($data['client_name']),
        'client_document' => trim($data['client_document'] ?? ''),
        'seller_name' => trim($data['seller_name'] ?? ''),
        'sale_date' => $data['sale_date'],
        'subtotal' => floatval($data['subtotal'] ?? 0),
        'discount_amount' => floatval($data['discount_amount'] ?? 0),
        'freight_amount' => floatval($data['freight_amount'] ?? 0),
        'insurance_amount' => floatval($data['insurance_amount'] ?? 0),
        'other_expenses' => floatval($data['other_expenses'] ?? 0),
        'total_amount' => floatval($data['total_amount']),
        'payment_method' => trim($data['payment_method'] ?? ''),
        'payment_terms' => trim($data['payment_terms'] ?? ''),
        'freight_type' => $data['freight_type'] ?? 'Por conta',
        'carrier' => trim($data['carrier'] ?? ''),
        'observations' => trim($data['observations'] ?? ''),
        'status' => $data['status'] ?? 'Pendente'
    ];
}

// Função para validar item da venda
function validateSaleItem($item) {
    $errors = [];
    
    if (empty($item['product_id']) || !is_numeric($item['product_id'])) {
        $errors[] = 'ID do produto é obrigatório';
    }
    
    if (empty($item['quantity']) || !is_numeric($item['quantity']) || $item['quantity'] <= 0) {
        $errors[] = 'Quantidade deve ser maior que zero';
    }
    
    if (!isset($item['unit_price']) || !is_numeric($item['unit_price']) || $item['unit_price'] < 0) {
        $errors[] = 'Preço unitário deve ser um valor válido';
    }
    
    return $errors;
}

// Obter dados JSON do corpo da requisição
$input = file_get_contents('php://input');
$requestData = json_decode($input, true);

// Determinar ação
$action = $requestData['action'] ?? $_GET['action'] ?? $_POST['action'] ?? '';

try {
    switch ($action) {
        case 'create':
            // Criar nova venda
            $saleData = formatSaleData($requestData);
            $errors = validateSaleData($requestData);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se número da venda já existe
            $stmt = $conn->prepare("SELECT id FROM sales WHERE sale_number = ?");
            $stmt->bind_param("s", $saleData['sale_number']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Número da venda já existe'
                ]);
                break;
            }
            
            // Iniciar transação
            $conn->begin_transaction();
            
            try {
                // Inserir venda
                $stmt = $conn->prepare("
                    INSERT INTO sales (sale_number, client_name, client_document, seller_name, sale_date, 
                                     subtotal, discount_amount, freight_amount, insurance_amount, other_expenses, 
                                     total_amount, payment_method, payment_terms, freight_type, carrier, 
                                     observations, status, created_at, updated_at) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
                ");
                
                $stmt->bind_param(
                    "sssssdddddsssssss",
                    $saleData['sale_number'],
                    $saleData['client_name'],
                    $saleData['client_document'],
                    $saleData['seller_name'],
                    $saleData['sale_date'],
                    $saleData['subtotal'],
                    $saleData['discount_amount'],
                    $saleData['freight_amount'],
                    $saleData['insurance_amount'],
                    $saleData['other_expenses'],
                    $saleData['total_amount'],
                    $saleData['payment_method'],
                    $saleData['payment_terms'],
                    $saleData['freight_type'],
                    $saleData['carrier'],
                    $saleData['observations'],
                    $saleData['status']
                );
                
                if (!$stmt->execute()) {
                    throw new Exception('Erro ao inserir venda: ' . $conn->error);
                }
                
                $saleId = $conn->insert_id;
                
                // Inserir itens da venda
                $itemStmt = $conn->prepare("
                    INSERT INTO sale_items (sale_id, product_id, product_code, product_name, quantity, 
                                          unit_price, discount_percent, discount_amount, total_amount, created_at) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
                ");
                
                foreach ($requestData['items'] as $item) {
                    $itemErrors = validateSaleItem($item);
                    if (!empty($itemErrors)) {
                        throw new Exception('Item inválido: ' . implode(', ', $itemErrors));
                    }
                    
                    $itemStmt->bind_param(
                        "iissddddd",
                        $saleId,
                        $item['product_id'],
                        $item['product_code'],
                        $item['product_name'],
                        $item['quantity'],
                        $item['unit_price'],
                        $item['discount_percent'] ?? 0,
                        $item['discount_amount'] ?? 0,
                        $item['total_amount']
                    );
                    
                    if (!$itemStmt->execute()) {
                        throw new Exception('Erro ao inserir item da venda: ' . $conn->error);
                    }
                    
                    // Atualizar estoque do produto (opcional)
                    $updateStockStmt = $conn->prepare("
                        UPDATE products 
                        SET stock_quantity = stock_quantity - ? 
                        WHERE id = ? AND stock_quantity >= ?
                    ");
                    
                    $updateStockStmt->bind_param("did", $item['quantity'], $item['product_id'], $item['quantity']);
                    $updateStockStmt->execute();
                    
                    // Verificar se o estoque foi atualizado (se não, produto não tem estoque suficiente)
                    if ($updateStockStmt->affected_rows === 0) {
                        // Buscar produto para verificar estoque
                        $checkStockStmt = $conn->prepare("SELECT name, stock_quantity FROM products WHERE id = ?");
                        $checkStockStmt->bind_param("i", $item['product_id']);
                        $checkStockStmt->execute();
                        $productResult = $checkStockStmt->get_result();
                        
                        if ($productResult->num_rows > 0) {
                            $product = $productResult->fetch_assoc();
                            throw new Exception("Estoque insuficiente para o produto: {$product['name']}. Estoque atual: {$product['stock_quantity']}");
                        } else {
                            throw new Exception("Produto não encontrado: ID {$item['product_id']}");
                        }
                    }
                }
                
                // Commit da transação
                $conn->commit();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Venda criada com sucesso',
                    'sale_id' => $saleId,
                    'sale_number' => $saleData['sale_number']
                ]);
                
            } catch (Exception $e) {
                // Rollback da transação
                $conn->rollback();
                throw $e;
            }
            break;
            
        case 'list':
            // Listar vendas
            $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
            $limit = isset($_GET['limit']) ? max(1, min(100, (int)$_GET['limit'])) : 25;
            $search = isset($_GET['search']) ? trim($_GET['search']) : '';
            $status = isset($_GET['status']) ? $_GET['status'] : '';
            $dateFrom = isset($_GET['date_from']) ? $_GET['date_from'] : '';
            $dateTo = isset($_GET['date_to']) ? $_GET['date_to'] : '';
            $sortColumn = isset($_GET['sort']) ? $_GET['sort'] : 'created_at';
            $sortDirection = isset($_GET['direction']) && $_GET['direction'] === 'asc' ? 'ASC' : 'DESC';
            
            // Validar coluna de ordenação
            $allowedSortColumns = ['id', 'sale_number', 'client_name', 'sale_date', 'total_amount', 'status', 'created_at'];
            if (!in_array($sortColumn, $allowedSortColumns)) {
                $sortColumn = 'created_at';
            }
            
            // Construir query base
            $whereClause = '';
            $params = [];
            $types = '';
            $conditions = [];
            
            // Filtro de busca
            if (!empty($search)) {
                $conditions[] = "(sale_number LIKE ? OR client_name LIKE ? OR client_document LIKE ?)";
                $searchTerm = "%{$search}%";
                $params = array_merge($params, [$searchTerm, $searchTerm, $searchTerm]);
                $types .= 'sss';
            }
            
            // Filtro por status
            if (!empty($status)) {
                $conditions[] = "status = ?";
                $params[] = $status;
                $types .= 's';
            }
            
            // Filtro por data
            if (!empty($dateFrom)) {
                $conditions[] = "sale_date >= ?";
                $params[] = $dateFrom;
                $types .= 's';
            }
            
            if (!empty($dateTo)) {
                $conditions[] = "sale_date <= ?";
                $params[] = $dateTo;
                $types .= 's';
            }
            
            if (!empty($conditions)) {
                $whereClause = " WHERE " . implode(' AND ', $conditions);
            }
            
            // Contar total de registros
            $countQuery = "SELECT COUNT(*) as total FROM sales" . $whereClause;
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
                SELECT id, sale_number, client_name, client_document, seller_name, sale_date, 
                       subtotal, discount_amount, freight_amount, insurance_amount, other_expenses, 
                       total_amount, payment_method, payment_terms, freight_type, carrier, 
                       observations, status, created_at, updated_at 
                FROM sales 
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
            
            $sales = [];
            while ($row = $result->fetch_assoc()) {
                $sales[] = [
                    'id' => (int)$row['id'],
                    'sale_number' => $row['sale_number'],
                    'client_name' => $row['client_name'],
                    'client_document' => $row['client_document'],
                    'seller_name' => $row['seller_name'],
                    'sale_date' => $row['sale_date'],
                    'subtotal' => (float)$row['subtotal'],
                    'discount_amount' => (float)$row['discount_amount'],
                    'freight_amount' => (float)$row['freight_amount'],
                    'insurance_amount' => (float)$row['insurance_amount'],
                    'other_expenses' => (float)$row['other_expenses'],
                    'total_amount' => (float)$row['total_amount'],
                    'payment_method' => $row['payment_method'],
                    'payment_terms' => $row['payment_terms'],
                    'freight_type' => $row['freight_type'],
                    'carrier' => $row['carrier'],
                    'observations' => $row['observations'],
                    'status' => $row['status'],
                    'created_at' => $row['created_at'],
                    'updated_at' => $row['updated_at']
                ];
            }
            
            // Calcular informações de paginação
            $totalPages = ceil($totalRecords / $limit);
            
            echo json_encode([
                'success' => true,
                'sales' => $sales,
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
            // Obter venda específica com itens
            $id = (int)($_GET['id'] ?? $requestData['id'] ?? 0);
            
            if ($id <= 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'ID da venda é obrigatório'
                ]);
                break;
            }
            
            // Buscar venda
            $stmt = $conn->prepare("SELECT * FROM sales WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Venda não encontrada'
                ]);
                break;
            }
            
            $sale = $result->fetch_assoc();
            
            // Buscar itens da venda
            $itemsStmt = $conn->prepare("SELECT * FROM sale_items WHERE sale_id = ? ORDER BY id");
            $itemsStmt->bind_param("i", $id);
            $itemsStmt->execute();
            $itemsResult = $itemsStmt->get_result();
            
            $items = [];
            while ($item = $itemsResult->fetch_assoc()) {
                $items[] = [
                    'id' => (int)$item['id'],
                    'product_id' => (int)$item['product_id'],
                    'product_code' => $item['product_code'],
                    'product_name' => $item['product_name'],
                    'quantity' => (float)$item['quantity'],
                    'unit_price' => (float)$item['unit_price'],
                    'discount_percent' => (float)$item['discount_percent'],
                    'discount_amount' => (float)$item['discount_amount'],
                    'total_amount' => (float)$item['total_amount']
                ];
            }
            
            echo json_encode([
                'success' => true,
                'sale' => [
                    'id' => (int)$sale['id'],
                    'sale_number' => $sale['sale_number'],
                    'client_name' => $sale['client_name'],
                    'client_document' => $sale['client_document'],
                    'seller_name' => $sale['seller_name'],
                    'sale_date' => $sale['sale_date'],
                    'subtotal' => (float)$sale['subtotal'],
                    'discount_amount' => (float)$sale['discount_amount'],
                    'freight_amount' => (float)$sale['freight_amount'],
                    'insurance_amount' => (float)$sale['insurance_amount'],
                    'other_expenses' => (float)$sale['other_expenses'],
                    'total_amount' => (float)$sale['total_amount'],
                    'payment_method' => $sale['payment_method'],
                    'payment_terms' => $sale['payment_terms'],
                    'freight_type' => $sale['freight_type'],
                    'carrier' => $sale['carrier'],
                    'observations' => $sale['observations'],
                    'status' => $sale['status'],
                    'items' => $items,
                    'created_at' => $sale['created_at'],
                    'updated_at' => $sale['updated_at']
                ]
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