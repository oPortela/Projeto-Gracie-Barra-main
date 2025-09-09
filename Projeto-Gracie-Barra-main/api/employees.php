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

// Função para validar dados do funcionário
function validateEmployeeData($data) {
    $errors = [];
    
    if (empty($data['name'])) {
        $errors[] = 'Nome é obrigatório';
    }
    
    if (empty($data['email'])) {
        $errors[] = 'Email é obrigatório';
    } elseif (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Email inválido';
    }
    
    if (empty($data['phone'])) {
        $errors[] = 'Telefone é obrigatório';
    }
    
    if (empty($data['position'])) {
        $errors[] = 'Cargo é obrigatório';
    }
    
    if (empty($data['department'])) {
        $errors[] = 'Departamento é obrigatório';
    }
    
    if (empty($data['salary']) || !is_numeric($data['salary']) || $data['salary'] <= 0) {
        $errors[] = 'Salário deve ser um valor válido maior que zero';
    }
    
    if (empty($data['hire_date'])) {
        $errors[] = 'Data de admissão é obrigatória';
    }
    
    return $errors;
}

// Função para formatar dados do funcionário
function formatEmployeeData($data) {
    return [
        'name' => trim($data['name']),
        'email' => trim(strtolower($data['email'])),
        'phone' => trim($data['phone']),
        'position' => trim($data['position']),
        'department' => trim($data['department']),
        'salary' => floatval($data['salary']),
        'hire_date' => $data['hire_date'],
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
            $allowedSortColumns = ['id', 'name', 'email', 'position', 'department', 'salary', 'hire_date', 'status'];
            if (!in_array($sortColumn, $allowedSortColumns)) {
                $sortColumn = 'name';
            }
            
            // Construir query base
            $whereClause = '';
            $params = [];
            $types = '';
            
            if (!empty($search)) {
                $whereClause = " WHERE (name LIKE ? OR email LIKE ? OR position LIKE ? OR department LIKE ? OR id LIKE ?)";
                $searchTerm = "%{$search}%";
                $params = [$searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm];
                $types = 'sssss';
            }
            
            // Contar total de registros
            $countQuery = "SELECT COUNT(*) as total FROM employees" . $whereClause;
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
                SELECT id, name, email, phone, position, department, salary, hire_date, status, created_at, updated_at 
                FROM employees 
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
            
            $employees = [];
            while ($row = $result->fetch_assoc()) {
                $employees[] = [
                    'id' => (int)$row['id'],
                    'name' => $row['name'],
                    'email' => $row['email'],
                    'phone' => $row['phone'],
                    'position' => $row['position'],
                    'department' => $row['department'],
                    'salary' => (float)$row['salary'],
                    'hire_date' => $row['hire_date'],
                    'status' => $row['status'],
                    'created_at' => $row['created_at'],
                    'updated_at' => $row['updated_at']
                ];
            }
            
            // Calcular informações de paginação
            $totalPages = ceil($totalRecords / $limit);
            
            echo json_encode([
                'success' => true,
                'employees' => $employees,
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
            // Criar novo funcionário
            $employeeData = formatEmployeeData($_POST);
            $errors = validateEmployeeData($employeeData);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se email já existe
            $stmt = $conn->prepare("SELECT id FROM employees WHERE email = ?");
            $stmt->bind_param("s", $employeeData['email']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Email já está em uso por outro funcionário'
                ]);
                break;
            }
            
            // Inserir novo funcionário
            $stmt = $conn->prepare("
                INSERT INTO employees (name, email, phone, position, department, salary, hire_date, status, created_at, updated_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            ");
            
            $stmt->bind_param(
                "sssssdss",
                $employeeData['name'],
                $employeeData['email'],
                $employeeData['phone'],
                $employeeData['position'],
                $employeeData['department'],
                $employeeData['salary'],
                $employeeData['hire_date'],
                $employeeData['status']
            );
            
            if ($stmt->execute()) {
                $newId = $conn->insert_id;
                
                // Buscar o funcionário criado
                $stmt = $conn->prepare("SELECT * FROM employees WHERE id = ?");
                $stmt->bind_param("i", $newId);
                $stmt->execute();
                $result = $stmt->get_result();
                $employee = $result->fetch_assoc();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Funcionário criado com sucesso',
                    'employee' => [
                        'id' => (int)$employee['id'],
                        'name' => $employee['name'],
                        'email' => $employee['email'],
                        'phone' => $employee['phone'],
                        'position' => $employee['position'],
                        'department' => $employee['department'],
                        'salary' => (float)$employee['salary'],
                        'hire_date' => $employee['hire_date'],
                        'status' => $employee['status']
                    ]
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao criar funcionário: ' . $conn->error
                ]);
            }
            break;
            
        case 'update':
            // Atualizar funcionário existente
            $id = (int)$_POST['id'];
            $employeeData = formatEmployeeData($_POST);
            $errors = validateEmployeeData($employeeData);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se funcionário existe
            $stmt = $conn->prepare("SELECT id FROM employees WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Funcionário não encontrado'
                ]);
                break;
            }
            
            // Verificar se email já existe (exceto para o próprio funcionário)
            $stmt = $conn->prepare("SELECT id FROM employees WHERE email = ? AND id != ?");
            $stmt->bind_param("si", $employeeData['email'], $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Email já está em uso por outro funcionário'
                ]);
                break;
            }
            
            // Atualizar funcionário
            $stmt = $conn->prepare("
                UPDATE employees 
                SET name = ?, email = ?, phone = ?, position = ?, department = ?, salary = ?, hire_date = ?, status = ?, updated_at = NOW()
                WHERE id = ?
            ");
            
            $stmt->bind_param(
                "sssssdssi",
                $employeeData['name'],
                $employeeData['email'],
                $employeeData['phone'],
                $employeeData['position'],
                $employeeData['department'],
                $employeeData['salary'],
                $employeeData['hire_date'],
                $employeeData['status'],
                $id
            );
            
            if ($stmt->execute()) {
                // Buscar o funcionário atualizado
                $stmt = $conn->prepare("SELECT * FROM employees WHERE id = ?");
                $stmt->bind_param("i", $id);
                $stmt->execute();
                $result = $stmt->get_result();
                $employee = $result->fetch_assoc();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Funcionário atualizado com sucesso',
                    'employee' => [
                        'id' => (int)$employee['id'],
                        'name' => $employee['name'],
                        'email' => $employee['email'],
                        'phone' => $employee['phone'],
                        'position' => $employee['position'],
                        'department' => $employee['department'],
                        'salary' => (float)$employee['salary'],
                        'hire_date' => $employee['hire_date'],
                        'status' => $employee['status']
                    ]
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao atualizar funcionário: ' . $conn->error
                ]);
            }
            break;
            
        case 'delete':
            // Excluir funcionário
            $id = (int)$_POST['id'];
            
            // Verificar se funcionário existe
            $stmt = $conn->prepare("SELECT id, name FROM employees WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Funcionário não encontrado'
                ]);
                break;
            }
            
            $employee = $result->fetch_assoc();
            
            // Excluir funcionário
            $stmt = $conn->prepare("DELETE FROM employees WHERE id = ?");
            $stmt->bind_param("i", $id);
            
            if ($stmt->execute()) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Funcionário "' . $employee['name'] . '" excluído com sucesso'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao excluir funcionário: ' . $conn->error
                ]);
            }
            break;
            
        case 'get':
            // Obter funcionário específico
            $id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
            
            if ($id <= 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'ID do funcionário é obrigatório'
                ]);
                break;
            }
            
            $stmt = $conn->prepare("SELECT * FROM employees WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Funcionário não encontrado'
                ]);
                break;
            }
            
            $employee = $result->fetch_assoc();
            
            echo json_encode([
                'success' => true,
                'employee' => [
                    'id' => (int)$employee['id'],
                    'name' => $employee['name'],
                    'email' => $employee['email'],
                    'phone' => $employee['phone'],
                    'position' => $employee['position'],
                    'department' => $employee['department'],
                    'salary' => (float)$employee['salary'],
                    'hire_date' => $employee['hire_date'],
                    'status' => $employee['status'],
                    'created_at' => $employee['created_at'],
                    'updated_at' => $employee['updated_at']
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