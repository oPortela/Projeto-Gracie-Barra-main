<?php
require_once 'api/connection.php';

echo "<h2>Verificação da Estrutura do Banco de Dados</h2>";

try {
    // Verificar se a tabela USUARIOS existe
    echo "<h3>1. Verificando se a tabela USUARIOS existe:</h3>";
    $result = $conn->query("SHOW TABLES LIKE 'USUARIOS'");
    if ($result && $result->num_rows > 0) {
        echo "✅ Tabela USUARIOS existe<br>";
    } else {
        echo "❌ Tabela USUARIOS não existe<br>";
        exit;
    }

    // Verificar estrutura da tabela
    echo "<h3>2. Estrutura da tabela USUARIOS:</h3>";
    $result = $conn->query("DESCRIBE USUARIOS");
    if ($result) {
        echo "<table border='1' cellpadding='5'>";
        echo "<tr><th>Campo</th><th>Tipo</th><th>Null</th><th>Key</th><th>Default</th><th>Extra</th></tr>";
        while ($row = $result->fetch_assoc()) {
            echo "<tr>";
            echo "<td>" . $row['Field'] . "</td>";
            echo "<td>" . $row['Type'] . "</td>";
            echo "<td>" . $row['Null'] . "</td>";
            echo "<td>" . $row['Key'] . "</td>";
            echo "<td>" . ($row['Default'] ?? 'NULL') . "</td>";
            echo "<td>" . $row['Extra'] . "</td>";
            echo "</tr>";
        }
        echo "</table>";
    }

    // Verificar se há usuários na tabela
    echo "<h3>3. Usuários existentes na tabela:</h3>";
    $result = $conn->query("SELECT COUNT(*) as total FROM USUARIOS");
    if ($result) {
        $row = $result->fetch_assoc();
        echo "Total de usuários: " . $row['total'] . "<br><br>";
    }

    // Mostrar alguns usuários
    echo "<h3>4. Primeiros usuários (máximo 5):</h3>";
    $result = $conn->query("SELECT codusur, usuario, nome, email, FUNCAO, status, permissoes FROM USUARIOS LIMIT 5");
    if ($result && $result->num_rows > 0) {
        echo "<table border='1' cellpadding='5'>";
        echo "<tr><th>ID</th><th>Usuário</th><th>Nome</th><th>Email</th><th>Função</th><th>Status</th><th>Permissões</th></tr>";
        while ($row = $result->fetch_assoc()) {
            echo "<tr>";
            echo "<td>" . $row['codusur'] . "</td>";
            echo "<td>" . $row['usuario'] . "</td>";
            echo "<td>" . $row['nome'] . "</td>";
            echo "<td>" . ($row['email'] ?? 'N/A') . "</td>";
            echo "<td>" . $row['FUNCAO'] . "</td>";
            echo "<td>" . ($row['status'] ?? 'N/A') . "</td>";
            echo "<td><pre>" . ($row['permissoes'] ? substr($row['permissoes'], 0, 100) . '...' : 'NULL') . "</pre></td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "Nenhum usuário encontrado na tabela.<br>";
    }

    // Verificar se há colunas necessárias
    echo "<h3>5. Verificando colunas necessárias:</h3>";
    $requiredColumns = ['codusur', 'usuario', 'nome', 'senha', 'FUNCAO', 'email', 'permissoes', 'status'];
    $result = $conn->query("DESCRIBE USUARIOS");
    $existingColumns = [];
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $existingColumns[] = $row['Field'];
        }
    }
    
    foreach ($requiredColumns as $column) {
        if (in_array($column, $existingColumns)) {
            echo "✅ Coluna '$column' existe<br>";
        } else {
            echo "❌ Coluna '$column' não existe<br>";
        }
    }

    // Testar inserção de usuário de teste (se não existir)
    echo "<h3>6. Testando criação de usuário de teste:</h3>";
    $stmt = $conn->prepare("SELECT codusur FROM USUARIOS WHERE usuario = 'teste_api'");
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result && $result->num_rows > 0) {
        echo "Usuário de teste já existe.<br>";
    } else {
        $testUser = 'teste_api';
        $testName = 'Usuário de Teste API';
        $testPassword = password_hash('123456', PASSWORD_DEFAULT);
        $testRole = 'vendedor';
        $testPermissions = json_encode(['dashboard' => true, 'vendas' => true]);
        
        $stmt = $conn->prepare("INSERT INTO USUARIOS (usuario, nome, senha, FUNCAO, permissoes, data_cadastro, ativo) VALUES (?, ?, ?, ?, ?, NOW(), 1)");
        $stmt->bind_param("sssss", $testUser, $testName, $testPassword, $testRole, $testPermissions);
        
        if ($stmt->execute()) {
            echo "✅ Usuário de teste criado com sucesso (ID: " . $conn->insert_id . ")<br>";
        } else {
            echo "❌ Erro ao criar usuário de teste: " . $conn->error . "<br>";
        }
    }

} catch (Exception $e) {
    echo "<h3>Erro: " . $e->getMessage() . "</h3>";
}

$conn->close();
?>

<p><a href="test_users_api.php">Testar API de Usuários</a></p>
<p><a href="cadastroUsuarios.html">Ir para Cadastro de Usuários</a></p>