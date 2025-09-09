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

// Determinar ação
$action = $_GET['action'] ?? $_POST['action'] ?? 'login';

try {
    switch ($action) {
        case 'login':
            handleLogin();
            break;
            
        case 'get_user_data':
            handleGetUserData();
            break;
            
        case 'update_profile':
            handleUpdateProfile();
            break;

        case 'change_password':
            handleChangePassword();
            break;
            
        default:
            echo json_encode(['success' => false, 'message' => 'Ação não especificada ou inválida']);
            break;
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erro interno do servidor: ' . $e->getMessage()]);
}

function handleLogin() {
    global $conn;
    
    $usuario = $_POST['usuario'] ?? null;
    $senha = $_POST['senha'] ?? null;

    if (!$usuario || !$senha) {
        echo json_encode(['success' => false, 'message' => 'Dados incompletos']);
        return;
    }

    $stmt = $conn->prepare("SELECT codusur, usuario, senha, nome, funcao FROM usuarios WHERE usuario = ? AND ativo = 1");
    $stmt->bind_param("s", $usuario);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result && $result->num_rows > 0) {
        $user_data = $result->fetch_assoc();

        if (password_verify($senha, $user_data['senha'])) {
            // Atualizar último login
            $updateStmt = $conn->prepare("UPDATE usuarios SET ultimo_login = NOW() WHERE codusur = ?");
            $updateStmt->bind_param("i", $user_data['codusur']);
            $updateStmt->execute();
            
            // Criar sessão
            $_SESSION['usuario'] = $usuario;
            $_SESSION['user_id'] = $user_data['codusur'];
            $_SESSION['nome'] = $user_data['nome'];
            $_SESSION['funcao'] = $user_data['funcao'];
            
            echo json_encode([
                'success' => true, 
                'message' => 'Login bem-sucedido!',
                'user' => [
                    'id' => $user_data['codusur'],
                    'usuario' => $user_data['usuario'],
                    'nome' => $user_data['nome'],
                    'funcao' => $user_data['funcao']
                ]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Usuário ou senha inválidos.']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Usuário ou senha inválidos.']);
    }
}

function handleGetUserData() {
    global $conn;
    
    // Verificar se usuário está logado
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        return;
    }
    
    $user_id = $_SESSION['user_id'];
    
    $stmt = $conn->prepare("
        SELECT codusur, nome, cpf, data_cadastro, usuario, funcao, ativo, ultimo_login 
        FROM usuarios 
        WHERE codusur = ?
    ");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result && $result->num_rows > 0) {
        $user_data = $result->fetch_assoc();
        
        echo json_encode([
            'success' => true,
            'data' => [
                'id' => (int)$user_data['codusur'],
                'nome' => $user_data['nome'],
                'cpf' => $user_data['cpf'],
                'data_cadastro' => $user_data['data_cadastro'],
                'usuario' => $user_data['usuario'],
                'funcao' => $user_data['funcao'],
                'ativo' => (bool)$user_data['ativo'],
                'ultimo_login' => $user_data['ultimo_login']
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Usuário não encontrado']);
    }
}

function handleUpdateProfile() {
    global $conn;
    
    // Verificar se usuário está logado
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        return;
    }
    
    $user_id = $_SESSION['user_id'];
    $nome = trim($_POST['nome'] ?? '');
    
    // Validações
    if (empty($nome)) {
        echo json_encode(['success' => false, 'message' => 'Nome é obrigatório']);
        return;
    }
    
    // Atualizar perfil
    $stmt = $conn->prepare("UPDATE usuarios SET nome = ? WHERE codusur = ?");
    $stmt->bind_param("si", $nome, $user_id);
    
    if ($stmt->execute()) {
        // Atualizar sessão
        $_SESSION['nome'] = $nome;
        
        echo json_encode([
            'success' => true,
            'message' => 'Perfil atualizado com sucesso'
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Erro ao atualizar perfil: ' . $conn->error]);
    }
}

function handleChangePassword() {
    global $conn;
    
    // Verificar se usuário está logado
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        return;
    }
    
    $user_id = $_SESSION['user_id'];
    $senha_atual = $_POST['senha_atual'] ?? '';
    $nova_senha = $_POST['nova_senha'] ?? '';
    $confirmar_senha = $_POST['confirmar_senha'] ?? '';
    
    // Validações
    if (empty($senha_atual)) {
        echo json_encode(['success' => false, 'message' => 'Senha atual é obrigatória']);
        return;
    }
    
    if (empty($nova_senha)) {
        echo json_encode(['success' => false, 'message' => 'Nova senha é obrigatória']);
        return;
    }
    
    if ($nova_senha !== $confirmar_senha) {
        echo json_encode(['success' => false, 'message' => 'As senhas não coincidem']);
        return;
    }
    
    // Validar força da senha
    if (!validarForcaSenha($nova_senha)) {
        echo json_encode(['success' => false, 'message' => 'A nova senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula, número e caractere especial']);
        return;
    }
    
    // Verificar senha atual
    $stmt = $conn->prepare("SELECT senha FROM usuarios WHERE codusur = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result && $result->num_rows > 0) {
        $user_data = $result->fetch_assoc();
        
        if (!password_verify($senha_atual, $user_data['senha'])) {
            echo json_encode(['success' => false, 'message' => 'Senha atual incorreta']);
            return;
        }
        
        // Atualizar senha
        $nova_senha_hash = password_hash($nova_senha, PASSWORD_DEFAULT);
        $updateStmt = $conn->prepare("UPDATE usuarios SET senha = ? WHERE codusur = ?");
        $updateStmt->bind_param("si", $nova_senha_hash, $user_id);
        
        if ($updateStmt->execute()) {
            echo json_encode([
                'success' => true,
                'message' => 'Senha alterada com sucesso'
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Erro ao alterar senha: ' . $conn->error]);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Usuário não encontrado']);
    }
}

/**
 * Função para validar força da senha
 */
function validarForcaSenha($senha) {
    // Mínimo 8 caracteres
    if (strlen($senha) < 8) {
        return false;
    }

    // Pelo menos uma letra maiúscula
    if (!preg_match('/[A-Z]/', $senha)) {
        return false;
    }

    // Pelo menos uma letra minúscula
    if (!preg_match('/[a-z]/', $senha)) {
        return false;
    }

    // Pelo menos um número
    if (!preg_match('/\d/', $senha)) {
        return false;
    }

    // Pelo menos um caractere especial
    if (!preg_match('/[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]/', $senha)) {
        return false;
    }

    return true;
}

$conn->close();
?>