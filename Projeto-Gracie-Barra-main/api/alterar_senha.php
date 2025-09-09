<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Incluir arquivo de conexão
require_once 'connection.php';

// Verificar se é uma requisição POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

try {
    // Obter dados do POST
    $usuario = trim($_POST['usuario'] ?? '');
    $nova_senha = $_POST['nova_senha'] ?? '';

    // Validar dados obrigatórios
    if (empty($usuario)) {
        echo json_encode(['success' => false, 'message' => 'Usuário é obrigatório']);
        exit;
    }

    if (empty($nova_senha)) {
        echo json_encode(['success' => false, 'message' => 'Nova senha é obrigatória']);
        exit;
    }

    // Validar força da senha
    if (!validarForcaSenha($nova_senha)) {
        echo json_encode(['success' => false, 'message' => 'A senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula, número e caractere especial']);
        exit;
    }

    // Verificar se o usuário existe
    $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE usuario = ?");
    $stmt->bind_param("s", $usuario);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();

    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'Usuário não encontrado']);
        exit;
    }

    // Criptografar nova senha
    $senha_hash = password_hash($nova_senha, PASSWORD_DEFAULT);

    // Atualizar senha no banco de dados
    $stmt = $conn->prepare("UPDATE USUARIOS SET senha = ? WHERE usuario = ?");
    $stmt->bind_param("ss", $senha_hash, $usuario);
    $resultado = $stmt->execute();

    if ($resultado) {
        echo json_encode([
            'success' => true, 
            'message' => 'Senha alterada com sucesso'
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Erro ao alterar senha']);
    }

} catch (Exception $e) {
    error_log("Erro na alteração de senha: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Erro interno do servidor']);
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
?>