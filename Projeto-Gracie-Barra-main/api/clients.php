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

// Função para validar dados do cliente
function validateClientData($data) {
    $errors = [];
    
    if (empty($data['name'])) {
        $errors[] = 'Nome do cliente é obrigatório';
    }
    
    if (empty($data['email'])) {
        $errors[] = 'Email é obrigatório';
    } elseif (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Email inválido';
    }
    
    if (empty($data['phone'])) {
        $errors[] = 'Telefone é obrigatório';
    }
    
    if (empty($data['cpf_cnpj'])) {
        $errors[] = 'CPF/CNPJ é obrigatório';
    }
    
    if (empty($data['address'])) {
        $errors[] = 'Endereço é obrigatório';
    }
    
    if (empty($data['registration_date'])) {
        $errors[] = 'Data de cadastro é obrigatória';
    }
    
    return $errors;
}

// Função para formatar dados do cliente
function formatClientData($data) {
    return [
        'name' => trim($data['name']),
        'email' => trim(strtolower($data['email'])),
        'phone' => trim($data['phone']),
        'cpf_cnpj' => trim($data['cpf_cnpj']),
        'address' => trim($data['address']),
        'registration_date' => $data['registration_date'],
        'status' => $data['status'] ?? 'Ativo'
    ];
}

// Determinar ação
$action = $_GET['action'] ?? $_POST['action'] ?? '';

try {
    switch ($action) {
        case 'list':
            // Parâmetros de paginação
            $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
            $limit = isset($_GET['limit']) ? max(1, min(100, (int)$_GET['limit'])) : 25;
            $search = isset($_GET['search']) ? trim($_GET['search']) : '';
            $sortColumn = isset($_GET['sort']) ? $_GET['sort'] : 'name';
            $sortDirection = isset($_GET['direction']) && $_GET['direction'] === 'desc' ? 'DESC' : 'ASC';
            
            // Validar coluna de ordenação
            $allowedSortColumns = ['id', 'name', 'email', 'cpf_cnpj', 'phone', 'address', 'registration_date', 'status'];
            if (!in_array($sortColumn, $allowedSortColumns)) {
                $sortColumn = 'name';
            }
            
            // Construir query base
            $whereClause = '';
            $params = [];
            $types = '';
            
            if (!empty($search)) {
                $whereClause = " WHERE (name LIKE ? OR email LIKE ? OR cpf_cnpj LIKE ? OR phone LIKE ? OR address LIKE ? OR id LIKE ?)";
                $searchTerm = "%{$search}%";
                $params = [$searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm];
                $types = 'ssssss';
            }
            
            // Contar total de registros
            $countQuery = "SELECT COUNT(*) as total FROM clients" . $whereClause;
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
                SELECT id, name, email, phone, cpf_cnpj, address, registration_date, status, created_at, updated_at 
                FROM clients 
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
            
            $clients = [];
            while ($row = $result->fetch_assoc()) {
                $clients[] = [
                    'id' => (int)$row['id'],
                    'name' => $row['name'],
                    'email' => $row['email'],
                    'phone' => $row['phone'],
                    'cpf_cnpj' => $row['cpf_cnpj'],
                    'address' => $row['address'],
                    'registration_date' => $row['registration_date'],
                    'status' => $row['status'],
                    'created_at' => $row['created_at'],
                    'updated_at' => $row['updated_at']
                ];
            }
            
            // Calcular informações de paginação
            $totalPages = ceil($totalRecords / $limit);
            
            echo json_encode([
                'success' => true,
                'clients' => $clients,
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
            
        case 'create':
            // Criar novo cliente
            $clientData = formatClientData($_POST);
            $errors = validateClientData($clientData);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se email já existe
            $stmt = $conn->prepare("SELECT id FROM clients WHERE email = ?");
            $stmt->bind_param("s", $clientData['email']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Email já está em uso por outro cliente'
                ]);
                break;
            }
            
            // Verificar se CPF/CNPJ já existe
            $stmt = $conn->prepare("SELECT id FROM clients WHERE cpf_cnpj = ?");
            $stmt->bind_param("s", $clientData['cpf_cnpj']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'CPF/CNPJ já está cadastrado'
                ]);
                break;
            }
            
            // Inserir novo cliente
            $stmt = $conn->prepare("
                INSERT INTO clients (name, email, phone, cpf_cnpj, address, registration_date, status, created_at, updated_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            ");
            
            $stmt->bind_param(
                "sssssss",
                $clientData['name'],
                $clientData['email'],
                $clientData['phone'],
                $clientData['cpf_cnpj'],
                $clientData['address'],
                $clientData['registration_date'],
                $clientData['status']
            );
            
            if ($stmt->execute()) {
                $newId = $conn->insert_id;
                
                // Buscar o cliente criado
                $stmt = $conn->prepare("SELECT * FROM clients WHERE id = ?");
                $stmt->bind_param("i", $newId);
                $stmt->execute();
                $result = $stmt->get_result();
                $client = $result->fetch_assoc();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Cliente criado com sucesso',
                    'client' => [
                        'id' => (int)$client['id'],
                        'name' => $client['name'],
                        'email' => $client['email'],
                        'phone' => $client['phone'],
                        'cpf_cnpj' => $client['cpf_cnpj'],
                        'address' => $client['address'],
                        'registration_date' => $client['registration_date'],
                        'status' => $client['status']
                    ]
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao criar cliente: ' . $conn->error
                ]);
            }
            break;
            
        case 'update':
            // Atualizar cliente existente
            $id = (int)$_POST['id'];
            $clientData = formatClientData($_POST);
            $errors = validateClientData($clientData);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se cliente existe
            $stmt = $conn->prepare("SELECT id FROM clients WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Cliente não encontrado'
                ]);
                break;
            }
            
            // Verificar se email já existe (exceto para o próprio cliente)
            $stmt = $conn->prepare("SELECT id FROM clients WHERE email = ? AND id != ?");
            $stmt->bind_param("si", $clientData['email'], $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Email já está em uso por outro cliente'
                ]);
                break;
            }
            
            // Verificar se CPF/CNPJ já existe (exceto para o próprio cliente)
            $stmt = $conn->prepare("SELECT id FROM clients WHERE cpf_cnpj = ? AND id != ?");
            $stmt->bind_param("si", $clientData['cpf_cnpj'], $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'CPF/CNPJ já está cadastrado para outro cliente'
                ]);
                break;
            }
            
            // Atualizar cliente
            $stmt = $conn->prepare("
                UPDATE clients 
                SET name = ?, email = ?, phone = ?, cpf_cnpj = ?, address = ?, registration_date = ?, status = ?, updated_at = NOW()
                WHERE id = ?
            ");
            
            $stmt->bind_param(
                "sssssssi",
                $clientData['name'],
                $clientData['email'],
                $clientData['phone'],
                $clientData['cpf_cnpj'],
                $clientData['address'],
                $clientData['registration_date'],
                $clientData['status'],
                $id
            );
            
            if ($stmt->execute()) {
                // Buscar o cliente atualizado
                $stmt = $conn->prepare("SELECT * FROM clients WHERE id = ?");
                $stmt->bind_param("i", $id);
                $stmt->execute();
                $result = $stmt->get_result();
                $client = $result->fetch_assoc();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Cliente atualizado com sucesso',
                    'client' => [
                        'id' => (int)$client['id'],
                        'name' => $client['name'],
                        'email' => $client['email'],
                        'phone' => $client['phone'],
                        'cpf_cnpj' => $client['cpf_cnpj'],
                        'address' => $client['address'],
                        'registration_date' => $client['registration_date'],
                        'status' => $client['status']
                    ]
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao atualizar cliente: ' . $conn->error
                ]);
            }
            break;
            
        case 'delete':
            // Excluir cliente
            $id = (int)$_POST['id'];
            
            // Verificar se cliente existe
            $stmt = $conn->prepare("SELECT id, name FROM clients WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Cliente não encontrado'
                ]);
                break;
            }
            
            $client = $result->fetch_assoc();
            
            // Excluir cliente
            $stmt = $conn->prepare("DELETE FROM clients WHERE id = ?");
            $stmt->bind_param("i", $id);
            
            if ($stmt->execute()) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Cliente "' . $client['name'] . '" excluído com sucesso'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao excluir cliente: ' . $conn->error
                ]);
            }
            break;
            
        case 'get':
            // Obter cliente específico
            $id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
            
            if ($id <= 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'ID do cliente é obrigatório'
                ]);
                break;
            }
            
            $stmt = $conn->prepare("SELECT * FROM clients WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Cliente não encontrado'
                ]);
                break;
            }
            
            $client = $result->fetch_assoc();
            
            echo json_encode([
                'success' => true,
                'client' => [
                    'id' => (int)$client['id'],
                    'name' => $client['name'],
                    'email' => $client['email'],
                    'phone' => $client['phone'],
                    'cpf_cnpj' => $client['cpf_cnpj'],
                    'address' => $client['address'],
                    'registration_date' => $client['registration_date'],
                    'status' => $client['status'],
                    'created_at' => $client['created_at'],
                    'updated_at' => $client['updated_at']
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