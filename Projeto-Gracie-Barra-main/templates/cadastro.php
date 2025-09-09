<?php
/**
 * Template de API para Sistema de Cadastro Reutilizável
 * Versão: 1.0
 * 
 * Este arquivo deve ser copiado e configurado para cada entidade específica
 */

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

// ========================================
// CONFIGURAÇÃO ESPECÍFICA DA ENTIDADE
// ========================================

// Nome da tabela no banco de dados
$TABLE_NAME = 'clients'; // ALTERE AQUI

// Nome da chave primária
$PRIMARY_KEY = 'id'; // ALTERE SE NECESSÁRIO

// Campos obrigatórios para validação
$REQUIRED_FIELDS = [
    'name' => 'Nome é obrigatório',
    'email' => 'Email é obrigatório',
    'phone' => 'Telefone é obrigatório',
    'cpf_cnpj' => 'CPF/CNPJ é obrigatório',
    'address' => 'Endereço é obrigatório',
    'registration_date' => 'Data de cadastro é obrigatória'
]; // ALTERE CONFORME NECESSÁRIO

// Campos únicos (que não podem ser duplicados)
$UNIQUE_FIELDS = [
    'email' => 'Email já está em uso',
    'cpf_cnpj' => 'CPF/CNPJ já está cadastrado'
]; // ALTERE CONFORME NECESSÁRIO

// Colunas permitidas para ordenação
$ALLOWED_SORT_COLUMNS = [
    'id', 'name', 'email', 'cpf_cnpj', 'phone', 'address', 'registration_date', 'status'
]; // ALTERE CONFORME NECESSÁRIO

// Campos para busca
$SEARCH_FIELDS = [
    'name', 'email', 'cpf_cnpj', 'phone', 'address'
]; // ALTERE CONFORME NECESSÁRIO

// Campos para seleção (SELECT)
$SELECT_FIELDS = [
    'id', 'name', 'email', 'phone', 'cpf_cnpj', 'address', 'registration_date', 'status', 'created_at', 'updated_at'
]; // ALTERE CONFORME NECESSÁRIO

// Campos para inserção/atualização
$DATA_FIELDS = [
    'name', 'email', 'phone', 'cpf_cnpj', 'address', 'registration_date', 'status'
]; // ALTERE CONFORME NECESSÁRIO

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

/**
 * Validar dados do registro
 */
function validateData($data) {
    global $REQUIRED_FIELDS;
    $errors = [];
    
    // Validar campos obrigatórios
    foreach ($REQUIRED_FIELDS as $field => $message) {
        if (empty($data[$field])) {
            $errors[] = $message;
        }
    }
    
    // Validações específicas
    if (!empty($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Email inválido';
    }
    
    // Adicione outras validações específicas aqui
    
    return $errors;
}

/**
 * Formatar dados do registro
 */
function formatData($data) {
    $formatted = [];
    
    foreach ($data as $key => $value) {
        switch ($key) {
            case 'email':
                $formatted[$key] = trim(strtolower($value));
                break;
            case 'name':
            case 'address':
                $formatted[$key] = trim($value);
                break;
            default:
                $formatted[$key] = trim($value);
                break;
        }
    }
    
    // Definir status padrão se não fornecido
    if (!isset($formatted['status'])) {
        $formatted['status'] = 'Ativo';
    }
    
    return $formatted;
}

/**
 * Verificar duplicidade de campos únicos
 */
function checkUniqueness($conn, $data, $excludeId = null) {
    global $TABLE_NAME, $PRIMARY_KEY, $UNIQUE_FIELDS;
    
    foreach ($UNIQUE_FIELDS as $field => $message) {
        if (!empty($data[$field])) {
            $query = "SELECT {$PRIMARY_KEY} FROM {$TABLE_NAME} WHERE {$field} = ?";
            $params = [$data[$field]];
            $types = 's';
            
            if ($excludeId) {
                $query .= " AND {$PRIMARY_KEY} != ?";
                $params[] = $excludeId;
                $types .= 'i';
            }
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param($types, ...$params);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                return $message;
            }
        }
    }
    
    return null;
}

/**
 * Construir query de busca
 */
function buildSearchQuery($searchTerm) {
    global $SEARCH_FIELDS;
    
    if (empty($searchTerm)) {
        return ['', [], ''];
    }
    
    $conditions = [];
    $params = [];
    $types = '';
    
    foreach ($SEARCH_FIELDS as $field) {
        $conditions[] = "{$field} LIKE ?";
        $params[] = "%{$searchTerm}%";
        $types .= 's';
    }
    
    $conditions[] = "id LIKE ?";
    $params[] = "%{$searchTerm}%";
    $types .= 's';
    
    $whereClause = " WHERE (" . implode(' OR ', $conditions) . ")";
    
    return [$whereClause, $params, $types];
}

// ========================================
// PROCESSAMENTO DAS AÇÕES
// ========================================

$action = $_GET['action'] ?? $_POST['action'] ?? '';

try {
    switch ($action) {
        case 'list':
            // Parâmetros de paginação
            $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
            $limit = isset($_GET['limit']) ? max(1, min(100, (int)$_GET['limit'])) : 25;
            $search = isset($_GET['search']) ? trim($_GET['search']) : '';
            $sortColumn = isset($_GET['sort']) ? $_GET['sort'] : 'id';
            $sortDirection = isset($_GET['direction']) && $_GET['direction'] === 'desc' ? 'DESC' : 'ASC';
            
            // Validar coluna de ordenação
            if (!in_array($sortColumn, $ALLOWED_SORT_COLUMNS)) {
                $sortColumn = 'id';
            }
            
            // Construir query de busca
            list($whereClause, $searchParams, $searchTypes) = buildSearchQuery($search);
            
            // Contar total de registros
            $countQuery = "SELECT COUNT(*) as total FROM {$TABLE_NAME}" . $whereClause;
            $countStmt = $conn->prepare($countQuery);
            if (!empty($searchParams)) {
                $countStmt->bind_param($searchTypes, ...$searchParams);
            }
            $countStmt->execute();
            $countResult = $countStmt->get_result();
            $totalRecords = $countResult->fetch_assoc()['total'];
            
            // Calcular offset
            $offset = ($page - 1) * $limit;
            
            // Query principal com paginação
            $selectFields = implode(', ', $SELECT_FIELDS);
            $query = "
                SELECT {$selectFields}
                FROM {$TABLE_NAME} 
                {$whereClause}
                ORDER BY {$sortColumn} {$sortDirection}
                LIMIT ? OFFSET ?
            ";
            
            $stmt = $conn->prepare($query);
            
            // Bind parameters
            if (!empty($searchParams)) {
                $searchParams[] = $limit;
                $searchParams[] = $offset;
                $searchTypes .= 'ii';
                $stmt->bind_param($searchTypes, ...$searchParams);
            } else {
                $stmt->bind_param('ii', $limit, $offset);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            
            $records = [];
            while ($row = $result->fetch_assoc()) {
                // Converter tipos apropriados
                $record = [];
                foreach ($row as $key => $value) {
                    if ($key === 'id') {
                        $record[$key] = (int)$value;
                    } else {
                        $record[$key] = $value;
                    }
                }
                $records[] = $record;
            }
            
            // Calcular informações de paginação
            $totalPages = ceil($totalRecords / $limit);
            
            echo json_encode([
                'success' => true,
                'clients' => $records, // ALTERE A CHAVE CONFORME NECESSÁRIO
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
            // Criar novo registro
            $data = formatData($_POST);
            $errors = validateData($data);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar unicidade
            $uniqueError = checkUniqueness($conn, $data);
            if ($uniqueError) {
                echo json_encode([
                    'success' => false,
                    'message' => $uniqueError
                ]);
                break;
            }
            
            // Preparar dados para inserção
            $fields = array_intersect_key($data, array_flip($DATA_FIELDS));
            $fieldNames = array_keys($fields);
            $fieldValues = array_values($fields);
            $placeholders = str_repeat('?,', count($fields) - 1) . '?';
            $types = str_repeat('s', count($fields));
            
            // Inserir novo registro
            $insertQuery = "
                INSERT INTO {$TABLE_NAME} (" . implode(', ', $fieldNames) . ", created_at, updated_at) 
                VALUES ({$placeholders}, NOW(), NOW())
            ";
            
            $stmt = $conn->prepare($insertQuery);
            $stmt->bind_param($types, ...$fieldValues);
            
            if ($stmt->execute()) {
                $newId = $conn->insert_id;
                
                // Buscar o registro criado
                $selectFields = implode(', ', $SELECT_FIELDS);
                $stmt = $conn->prepare("SELECT {$selectFields} FROM {$TABLE_NAME} WHERE {$PRIMARY_KEY} = ?");
                $stmt->bind_param("i", $newId);
                $stmt->execute();
                $result = $stmt->get_result();
                $record = $result->fetch_assoc();
                
                // Converter ID para inteiro
                $record['id'] = (int)$record['id'];
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Registro criado com sucesso',
                    'client' => $record // ALTERE A CHAVE CONFORME NECESSÁRIO
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao criar registro: ' . $conn->error
                ]);
            }
            break;
            
        case 'update':
            // Atualizar registro existente
            $id = (int)$_POST['id'];
            $data = formatData($_POST);
            $errors = validateData($data);
            
            if (!empty($errors)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $errors
                ]);
                break;
            }
            
            // Verificar se registro existe
            $stmt = $conn->prepare("SELECT {$PRIMARY_KEY} FROM {$TABLE_NAME} WHERE {$PRIMARY_KEY} = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Registro não encontrado'
                ]);
                break;
            }
            
            // Verificar unicidade (excluindo o próprio registro)
            $uniqueError = checkUniqueness($conn, $data, $id);
            if ($uniqueError) {
                echo json_encode([
                    'success' => false,
                    'message' => $uniqueError
                ]);
                break;
            }
            
            // Preparar dados para atualização
            $fields = array_intersect_key($data, array_flip($DATA_FIELDS));
            $setParts = [];
            $fieldValues = [];
            $types = '';
            
            foreach ($fields as $field => $value) {
                $setParts[] = "{$field} = ?";
                $fieldValues[] = $value;
                $types .= 's';
            }
            
            $fieldValues[] = $id;
            $types .= 'i';
            
            // Atualizar registro
            $updateQuery = "
                UPDATE {$TABLE_NAME} 
                SET " . implode(', ', $setParts) . ", updated_at = NOW()
                WHERE {$PRIMARY_KEY} = ?
            ";
            
            $stmt = $conn->prepare($updateQuery);
            $stmt->bind_param($types, ...$fieldValues);
            
            if ($stmt->execute()) {
                // Buscar o registro atualizado
                $selectFields = implode(', ', $SELECT_FIELDS);
                $stmt = $conn->prepare("SELECT {$selectFields} FROM {$TABLE_NAME} WHERE {$PRIMARY_KEY} = ?");
                $stmt->bind_param("i", $id);
                $stmt->execute();
                $result = $stmt->get_result();
                $record = $result->fetch_assoc();
                
                // Converter ID para inteiro
                $record['id'] = (int)$record['id'];
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Registro atualizado com sucesso',
                    'client' => $record // ALTERE A CHAVE CONFORME NECESSÁRIO
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao atualizar registro: ' . $conn->error
                ]);
            }
            break;
            
        case 'delete':
            // Excluir registro
            $id = (int)$_POST['id'];
            
            // Verificar se registro existe
            $stmt = $conn->prepare("SELECT {$PRIMARY_KEY}, name FROM {$TABLE_NAME} WHERE {$PRIMARY_KEY} = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Registro não encontrado'
                ]);
                break;
            }
            
            $record = $result->fetch_assoc();
            
            // Excluir registro
            $stmt = $conn->prepare("DELETE FROM {$TABLE_NAME} WHERE {$PRIMARY_KEY} = ?");
            $stmt->bind_param("i", $id);
            
            if ($stmt->execute()) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Registro "' . $record['name'] . '" excluído com sucesso'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Erro ao excluir registro: ' . $conn->error
                ]);
            }
            break;
            
        case 'get':
            // Obter registro específico
            $id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
            
            if ($id <= 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'ID do registro é obrigatório'
                ]);
                break;
            }
            
            $selectFields = implode(', ', $SELECT_FIELDS);
            $stmt = $conn->prepare("SELECT {$selectFields} FROM {$TABLE_NAME} WHERE {$PRIMARY_KEY} = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 0) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Registro não encontrado'
                ]);
                break;
            }
            
            $record = $result->fetch_assoc();
            $record['id'] = (int)$record['id'];
            
            echo json_encode([
                'success' => true,
                'client' => $record // ALTERE A CHAVE CONFORME NECESSÁRIO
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