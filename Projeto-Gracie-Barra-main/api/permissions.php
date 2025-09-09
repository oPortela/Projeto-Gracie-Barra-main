<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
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
if (!isAuthenticated()) {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            if (isset($_GET['action'])) {
                switch ($_GET['action']) {
                    case 'check':
                        checkPermission($_GET['permission'] ?? '');
                        break;
                    case 'user':
                        getUserPermissions($_GET['user_id'] ?? '');
                        break;
                    default:
                        getPermissionsList();
                        break;
                }
            } else {
                getPermissionsList();
            }
            break;
            
        case 'POST':
            if (isset($_GET['action']) && $_GET['action'] === 'check_multiple') {
                checkMultiplePermissions(json_decode(file_get_contents('php://input'), true));
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Ação não especificada']);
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

/**
 * Verificar se o usuário atual tem uma permissão específica
 */
function checkPermission($permission) {
    if (empty($permission)) {
        http_response_code(400);
        echo json_encode(['error' => 'Permissão não especificada']);
        return;
    }
    
    $userPermissions = getCurrentUserPermissions();
    $hasPermission = isset($userPermissions[$permission]) && $userPermissions[$permission];
    
    echo json_encode([
        'permission' => $permission,
        'has_permission' => $hasPermission
    ]);
}

/**
 * Verificar múltiplas permissões de uma vez
 */
function checkMultiplePermissions($data) {
    if (!isset($data['permissions']) || !is_array($data['permissions'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Lista de permissões inválida']);
        return;
    }
    
    $userPermissions = getCurrentUserPermissions();
    $results = [];
    
    foreach ($data['permissions'] as $permission) {
        $results[$permission] = isset($userPermissions[$permission]) && $userPermissions[$permission];
    }
    
    echo json_encode([
        'permissions' => $results
    ]);
}

/**
 * Obter permissões de um usuário específico
 */
function getUserPermissions($userId) {
    global $conn;
    
    // Se for 'current', usar o usuário da sessão
    if ($userId === 'current') {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Usuário não autenticado']);
            return;
        }
        $userId = $_SESSION['user_id'];
    }
    
    if (empty($userId)) {
        http_response_code(400);
        echo json_encode(['error' => 'ID do usuário não especificado']);
        return;
    }
    
    try {
        $stmt = $conn->prepare("SELECT permissoes, FUNCAO FROM USUARIOS WHERE codusur = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result && $result->num_rows > 0) {
            $user = $result->fetch_assoc();
            $permissions = json_decode($user['permissoes'], true) ?: [];
            
            // Se for administrador, dar todas as permissões
            if (in_array($user['FUNCAO'], ['admin', 'administrador'])) {
                $permissions = [
                    'dashboard' => true,
                    'cadastros' => true,
                    'funcionarios' => true,
                    'clientes' => true,
                    'fornecedores' => true,
                    'usuarios' => true,
                    'estoque' => true,
                    'produtos' => true,
                    'consultar-estoque' => true,
                    'movimentacao' => true,
                    'baixa-estoque' => true,
                    'vendas' => true,
                    'nova-venda' => true,
                    'consultar-vendas' => true,
                    'relatorios' => true,
                    'financeiro' => true,
                    'configuracoes' => true
                ];
            }
            
            echo json_encode([
                'user_id' => $userId,
                'role' => $user['FUNCAO'],
                'permissions' => $permissions
            ]);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Usuário não encontrado']);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao buscar permissões: ' . $e->getMessage()]);
    }
}

/**
 * Obter lista de todas as permissões disponíveis
 */
function getPermissionsList() {
    $permissions = [
        'dashboard' => [
            'name' => 'Dashboard',
            'description' => 'Acesso ao painel principal',
            'icon' => 'dashboard'
        ],
        'cadastros' => [
            'name' => 'Cadastros',
            'description' => 'Acesso ao módulo de cadastros',
            'icon' => 'add_box',
            'children' => [
                'funcionarios' => [
                    'name' => 'Funcionários',
                    'description' => 'Gerenciar funcionários'
                ],
                'clientes' => [
                    'name' => 'Clientes',
                    'description' => 'Gerenciar clientes'
                ],
                'fornecedores' => [
                    'name' => 'Fornecedores',
                    'description' => 'Gerenciar fornecedores'
                ],
                'usuarios' => [
                    'name' => 'Usuários',
                    'description' => 'Gerenciar usuários do sistema'
                ]
            ]
        ],
        'estoque' => [
            'name' => 'Estoque',
            'description' => 'Acesso ao módulo de estoque',
            'icon' => 'inventory',
            'children' => [
                'produtos' => [
                    'name' => 'Cadastrar Produtos',
                    'description' => 'Cadastrar e editar produtos'
                ],
                'consultar-estoque' => [
                    'name' => 'Consultar Estoque',
                    'description' => 'Visualizar estoque atual'
                ],
                'movimentacao' => [
                    'name' => 'Movimentação',
                    'description' => 'Registrar movimentações de estoque'
                ],
                'baixa-estoque' => [
                    'name' => 'Baixa de Estoque',
                    'description' => 'Dar baixa em produtos'
                ]
            ]
        ],
        'vendas' => [
            'name' => 'Vendas',
            'description' => 'Acesso ao módulo de vendas',
            'icon' => 'shopping_cart',
            'children' => [
                'nova-venda' => [
                    'name' => 'Nova Venda',
                    'description' => 'Registrar novas vendas'
                ],
                'consultar-vendas' => [
                    'name' => 'Consultar Vendas',
                    'description' => 'Visualizar vendas realizadas'
                ],
                'relatorios' => [
                    'name' => 'Relatórios',
                    'description' => 'Gerar relatórios de vendas'
                ],
                'financeiro' => [
                    'name' => 'Financeiro',
                    'description' => 'Controle financeiro'
                ]
            ]
        ],
        'configuracoes' => [
            'name' => 'Configurações',
            'description' => 'Configurações do sistema',
            'icon' => 'settings'
        ]
    ];
    
    echo json_encode([
        'permissions' => $permissions
    ]);
}

/**
 * Obter permissões do usuário atual da sessão
 */
function getCurrentUserPermissions() {
    global $conn;
    
    if (!isset($_SESSION['user_id'])) {
        return [];
    }
    
    try {
        $stmt = $conn->prepare("SELECT permissoes, FUNCAO FROM USUARIOS WHERE codusur = ?");
        $stmt->bind_param("i", $_SESSION['user_id']);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result && $result->num_rows > 0) {
            $user = $result->fetch_assoc();
            $permissions = json_decode($user['permissoes'], true) ?: [];
            
            // Se for administrador, dar todas as permissões
            if (in_array($user['FUNCAO'], ['admin', 'administrador'])) {
                return [
                    'dashboard' => true,
                    'cadastros' => true,
                    'funcionarios' => true,
                    'clientes' => true,
                    'fornecedores' => true,
                    'usuarios' => true,
                    'estoque' => true,
                    'produtos' => true,
                    'consultar-estoque' => true,
                    'movimentacao' => true,
                    'baixa-estoque' => true,
                    'vendas' => true,
                    'nova-venda' => true,
                    'consultar-vendas' => true,
                    'relatorios' => true,
                    'financeiro' => true,
                    'configuracoes' => true
                ];
            }
            
            return $permissions;
        }
        
        return [];
        
    } catch (Exception $e) {
        error_log('Erro ao buscar permissões do usuário: ' . $e->getMessage());
        return [];
    }
}

/**
 * Verificar se está autenticado (função auxiliar)
 */
function isAuthenticated() {
    return isset($_SESSION['user_id']) && !empty($_SESSION['user_id']);
}
?>