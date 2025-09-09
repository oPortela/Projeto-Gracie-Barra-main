<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'connection.php';

// Iniciar sessão se não estiver iniciada
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Verificar autenticação
if (!isset($_SESSION['user_id']) || empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

try {
    switch ($method) {
        case 'GET':
            if (isset($_GET['id'])) {
                getUser($_GET['id']);
            } else {
                getUsers();
            }
            break;
            
        case 'POST':
            createUser($input);
            break;
            
        case 'PUT':
            if (isset($_GET['id'])) {
                updateUser($_GET['id'], $input);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'ID do usuário é obrigatório']);
            }
            break;
            
        case 'DELETE':
            if (isset($_GET['id'])) {
                deleteUser($_GET['id']);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'ID do usuário é obrigatório']);
            }
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Método não permitido']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erro interno do servidor: ' . $e->getMessage()]);
}

function getUsers() {
    global $conn;
    
    try {
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 25;
        $search = isset($_GET['search']) ? $_GET['search'] : '';
        $sortBy = isset($_GET['sort_by']) ? $_GET['sort_by'] : 'codusur';
        $sortOrder = isset($_GET['sort_order']) ? $_GET['sort_order'] : 'ASC';
        
        $offset = ($page - 1) * $limit;
        
        // Mapear campos para a tabela USUARIOS
        $sortByMap = [
            'id' => 'codusur',
            'username' => 'usuario',
            'name' => 'nome',
            'email' => 'email',
            'role' => 'FUNCAO',
            'status' => 'status'
        ];
        
        $sortBy = $sortByMap[$sortBy] ?? 'codusur';
        
        // Construir query base
        $whereClause = '';
        $searchParam = '';
        
        if (!empty($search)) {
            $whereClause = "WHERE usuario LIKE ? OR nome LIKE ? OR email LIKE ? OR FUNCAO LIKE ?";
            $searchParam = "%$search%";
        }
        
        // Query para contar total de registros
        $countSql = "SELECT COUNT(*) FROM USUARIOS $whereClause";
        if (!empty($search)) {
            $countStmt = $conn->prepare($countSql);
            $countStmt->bind_param("ssss", $searchParam, $searchParam, $searchParam, $searchParam);
        } else {
            $countStmt = $conn->prepare($countSql);
        }
        $countStmt->execute();
        $result = $countStmt->get_result();
        $totalRecords = $result->fetch_row()[0];
        
        // Query para buscar usuários
        $sql = "SELECT codusur as id, usuario as username, nome as name, email, FUNCAO as role, 
                       status, permissoes as permissions, ULTIMO_LOGIN as last_login, 
                       data_cadastro as created_at, data_cadastro as updated_at 
                FROM USUARIOS 
                $whereClause 
                ORDER BY $sortBy $sortOrder 
                LIMIT ? OFFSET ?";
        
        $stmt = $conn->prepare($sql);
        
        if (!empty($search)) {
            $stmt->bind_param("ssssii", $searchParam, $searchParam, $searchParam, $searchParam, $limit, $offset);
        } else {
            $stmt->bind_param("ii", $limit, $offset);
        }
        
        $stmt->execute();
        $result = $stmt->get_result();
        $users = [];
        
        while ($row = $result->fetch_assoc()) {
            // Decodificar permissões JSON
            $row['permissions'] = json_decode($row['permissions'], true) ?: [];
            // Garantir que status existe
            $row['status'] = $row['status'] ?: 'Ativo';
            $users[] = $row;
        }
        
        echo json_encode([
            'users' => $users,
            'pagination' => [
                'current_page' => $page,
                'total_pages' => ceil($totalRecords / $limit),
                'total_records' => $totalRecords,
                'records_per_page' => $limit
            ]
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao buscar usuários: ' . $e->getMessage()]);
    }
}

function getUser($id) {
    global $conn;
    
    try {
        $stmt = $conn->prepare("SELECT codusur as id, usuario as username, nome as name, email, FUNCAO as role, status, permissoes as permissions, ULTIMO_LOGIN as last_login, data_cadastro as created_at, data_cadastro as updated_at FROM USUARIOS WHERE codusur = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result && $result->num_rows > 0) {
            $user = $result->fetch_assoc();
            $user['permissions'] = json_decode($user['permissions'], true) ?: [];
            $user['status'] = $user['status'] ?: 'Ativo';
            echo json_encode($user);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Usuário não encontrado']);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao buscar usuário: ' . $e->getMessage()]);
    }
}

function createUser($data) {
    global $conn;
    
    try {
        // Validar dados obrigatórios
        $requiredFields = ['username', 'name', 'password', 'role'];
        foreach ($requiredFields as $field) {
            if (empty($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Campo '$field' é obrigatório"]);
                return;
            }
        }
        
        // Verificar se username já existe
        $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE usuario = ?");
        $stmt->bind_param("s", $data['username']);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result && $result->num_rows > 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Nome de usuário já existe']);
            return;
        }
        
        // Verificar se email já existe (se fornecido)
        if (!empty($data['email'])) {
            $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE email = ?");
            $stmt->bind_param("s", $data['email']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result && $result->num_rows > 0) {
                http_response_code(400);
                echo json_encode(['error' => 'E-mail já está em uso']);
                return;
            }
        }
        
        // Validar senha
        if (strlen($data['password']) < 6) {
            http_response_code(400);
            echo json_encode(['error' => 'A senha deve ter pelo menos 6 caracteres']);
            return;
        }
        
        // Preparar dados
        $username = $data['username'];
        $name = $data['name'];
        $email = $data['email'] ?? '';
        $password = password_hash($data['password'], PASSWORD_DEFAULT);
        $role = $data['role'];
        $status = $data['status'] ?? 'Ativo';
        $permissions = json_encode($data['permissions'] ?? []);
        $cpf = !empty($data['cpf']) ? $data['cpf'] : NULL;
        
        // Verificar se CPF já existe (se fornecido)
        if ($cpf !== NULL) {
            $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE cpf = ?");
            $stmt->bind_param("s", $cpf);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result && $result->num_rows > 0) {
                http_response_code(400);
                echo json_encode(['error' => 'CPF já está em uso']);
                return;
            }
        }
        
        // Inserir usuário
        if ($cpf !== NULL) {
            $sql = "INSERT INTO USUARIOS (usuario, nome, email, senha, FUNCAO, status, permissoes, cpf, data_cadastro, ativo) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), 1)";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("ssssssss", $username, $name, $email, $password, $role, $status, $permissions, $cpf);
        } else {
            $sql = "INSERT INTO USUARIOS (usuario, nome, email, senha, FUNCAO, status, permissoes, data_cadastro, ativo) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), 1)";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("sssssss", $username, $name, $email, $password, $role, $status, $permissions);
        }
        
        if ($stmt->execute()) {
            $userId = $conn->insert_id;
            
            // Buscar usuário criado
            $stmt = $conn->prepare("SELECT codusur as id, usuario as username, nome as name, email, FUNCAO as role, status, permissoes as permissions, data_cadastro as created_at FROM USUARIOS WHERE codusur = ?");
            $stmt->bind_param("i", $userId);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result && $result->num_rows > 0) {
                $user = $result->fetch_assoc();
                $user['permissions'] = json_decode($user['permissions'], true) ?: [];
                
                http_response_code(201);
                echo json_encode([
                    'message' => 'Usuário criado com sucesso',
                    'user' => $user
                ]);
            } else {
                throw new Exception('Erro ao buscar usuário criado');
            }
        } else {
            throw new Exception('Erro ao inserir usuário: ' . $conn->error);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao criar usuário: ' . $e->getMessage()]);
    }
}

function updateUser($id, $data) {
    global $conn;
    
    try {
        // Verificar se usuário existe
        $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE codusur = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if (!$result || $result->num_rows === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Usuário não encontrado']);
            return;
        }
        
        // Preparar campos para atualização
        $updateFields = [];
        $params = [];
        $types = '';
        
        if (isset($data['username'])) {
            // Verificar se username já existe (exceto para o próprio usuário)
            $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE usuario = ? AND codusur != ?");
            $stmt->bind_param("si", $data['username'], $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result && $result->num_rows > 0) {
                http_response_code(400);
                echo json_encode(['error' => 'Nome de usuário já existe']);
                return;
            }
            
            $updateFields[] = "usuario = ?";
            $params[] = $data['username'];
            $types .= 's';
        }
        
        if (isset($data['name'])) {
            $updateFields[] = "nome = ?";
            $params[] = $data['name'];
            $types .= 's';
        }
        
        if (isset($data['email'])) {
            // Verificar se email já existe (exceto para o próprio usuário)
            if (!empty($data['email'])) {
                $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE email = ? AND codusur != ?");
                $stmt->bind_param("si", $data['email'], $id);
                $stmt->execute();
                $result = $stmt->get_result();
                
                if ($result && $result->num_rows > 0) {
                    http_response_code(400);
                    echo json_encode(['error' => 'E-mail já está em uso']);
                    return;
                }
            }
            
            $updateFields[] = "email = ?";
            $params[] = $data['email'];
            $types .= 's';
        }
        
        if (isset($data['password']) && !empty($data['password'])) {
            if (strlen($data['password']) < 6) {
                http_response_code(400);
                echo json_encode(['error' => 'A senha deve ter pelo menos 6 caracteres']);
                return;
            }
            
            $updateFields[] = "senha = ?";
            $params[] = password_hash($data['password'], PASSWORD_DEFAULT);
            $types .= 's';
        }
        
        if (isset($data['role'])) {
            $updateFields[] = "FUNCAO = ?";
            $params[] = $data['role'];
            $types .= 's';
        }
        
        if (isset($data['status'])) {
            $updateFields[] = "status = ?";
            $params[] = $data['status'];
            $types .= 's';
        }
        
        if (isset($data['permissions'])) {
            $updateFields[] = "permissoes = ?";
            $params[] = json_encode($data['permissions']);
            $types .= 's';
        }
        
        if (empty($updateFields)) {
            http_response_code(400);
            echo json_encode(['error' => 'Nenhum campo para atualizar']);
            return;
        }
        
        // Adicionar ID no final
        $params[] = $id;
        $types .= 'i';
        
        // Executar atualização
        $sql = "UPDATE USUARIOS SET " . implode(', ', $updateFields) . " WHERE codusur = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param($types, ...$params);
        
        if ($stmt->execute()) {
            // Buscar usuário atualizado
            $stmt = $conn->prepare("SELECT codusur as id, usuario as username, nome as name, email, FUNCAO as role, status, permissoes as permissions, data_cadastro as updated_at FROM USUARIOS WHERE codusur = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result && $result->num_rows > 0) {
                $user = $result->fetch_assoc();
                $user['permissions'] = json_decode($user['permissions'], true) ?: [];
                $user['status'] = $user['status'] ?: 'Ativo';
                
                echo json_encode([
                    'message' => 'Usuário atualizado com sucesso',
                    'user' => $user
                ]);
            } else {
                throw new Exception('Erro ao buscar usuário atualizado');
            }
        } else {
            throw new Exception('Erro ao atualizar usuário: ' . $conn->error);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao atualizar usuário: ' . $e->getMessage()]);
    }
}

function deleteUser($id) {
    global $conn;
    
    try {
        // Verificar se usuário existe
        $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE codusur = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if (!$result || $result->num_rows === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Usuário não encontrado']);
            return;
        }
        
        // Verificar se não é o último administrador
        $stmt = $conn->prepare("SELECT COUNT(*) FROM USUARIOS WHERE FUNCAO = 'administrador' AND (status = 'Ativo' OR status IS NULL)");
        $stmt->execute();
        $result = $stmt->get_result();
        $adminCount = $result->fetch_row()[0];
        
        $stmt = $conn->prepare("SELECT FUNCAO FROM USUARIOS WHERE codusur = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        $userRole = $result->fetch_row()[0];
        
        if ($userRole === 'administrador' && $adminCount <= 1) {
            http_response_code(400);
            echo json_encode(['error' => 'Não é possível excluir o último administrador do sistema']);
            return;
        }
        
        // Excluir usuário
        $stmt = $conn->prepare("DELETE FROM USUARIOS WHERE codusur = ?");
        $stmt->bind_param("i", $id);
        
        if ($stmt->execute()) {
            echo json_encode(['message' => 'Usuário excluído com sucesso']);
        } else {
            throw new Exception('Erro ao excluir usuário: ' . $conn->error);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao excluir usuário: ' . $e->getMessage()]);
    }
}
?>