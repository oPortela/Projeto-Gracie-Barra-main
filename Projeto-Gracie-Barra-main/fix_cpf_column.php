<?php
require_once 'api/connection.php';

echo "<h2>Corrigindo Problema da Coluna CPF</h2>";

try {
    // Verificar se a coluna CPF existe e tem restrição UNIQUE
    echo "<h3>1. Verificando estrutura da coluna CPF:</h3>";
    $result = $conn->query("SHOW INDEX FROM USUARIOS WHERE Column_name = 'cpf'");
    
    if ($result && $result->num_rows > 0) {
        echo "✅ Coluna CPF tem índice UNIQUE<br>";
        
        // Verificar se há registros com CPF vazio
        $result = $conn->query("SELECT COUNT(*) as count FROM USUARIOS WHERE cpf = ''");
        if ($result) {
            $row = $result->fetch_assoc();
            $emptyCount = $row['count'];
            echo "Registros com CPF vazio: $emptyCount<br>";
            
            if ($emptyCount > 0) {
                echo "<h3>2. Corrigindo registros com CPF vazio:</h3>";
                
                // Atualizar registros com CPF vazio para NULL
                $sql = "UPDATE USUARIOS SET cpf = NULL WHERE cpf = '' OR cpf IS NULL";
                if ($conn->query($sql)) {
                    echo "✅ Registros com CPF vazio atualizados para NULL (linhas afetadas: " . $conn->affected_rows . ")<br>";
                } else {
                    echo "❌ Erro ao atualizar registros: " . $conn->error . "<br>";
                }
            }
        }
        
        // Modificar a coluna para permitir NULL e manter UNIQUE apenas para valores não-nulos
        echo "<h3>3. Modificando estrutura da coluna CPF:</h3>";
        $sql = "ALTER TABLE USUARIOS MODIFY COLUMN cpf VARCHAR(11) NULL UNIQUE";
        if ($conn->query($sql)) {
            echo "✅ Coluna CPF modificada para permitir NULL<br>";
        } else {
            echo "❌ Erro ao modificar coluna: " . $conn->error . "<br>";
        }
        
    } else {
        echo "❌ Coluna CPF não tem índice UNIQUE ou não existe<br>";
        
        // Verificar se a coluna existe
        $result = $conn->query("SHOW COLUMNS FROM USUARIOS LIKE 'cpf'");
        if ($result && $result->num_rows > 0) {
            echo "Coluna CPF existe, adicionando índice UNIQUE que permite NULL<br>";
            
            // Primeiro, limpar CPFs vazios
            $conn->query("UPDATE USUARIOS SET cpf = NULL WHERE cpf = ''");
            
            // Adicionar índice UNIQUE
            $sql = "ALTER TABLE USUARIOS ADD UNIQUE KEY unique_cpf (cpf)";
            if ($conn->query($sql)) {
                echo "✅ Índice UNIQUE adicionado à coluna CPF<br>";
            } else {
                echo "❌ Erro ao adicionar índice: " . $conn->error . "<br>";
            }
        } else {
            echo "Coluna CPF não existe, criando...<br>";
            $sql = "ALTER TABLE USUARIOS ADD COLUMN cpf VARCHAR(11) NULL UNIQUE";
            if ($conn->query($sql)) {
                echo "✅ Coluna CPF criada com sucesso<br>";
            } else {
                echo "❌ Erro ao criar coluna: " . $conn->error . "<br>";
            }
        }
    }
    
    // Verificar estrutura final
    echo "<h3>4. Estrutura final da coluna CPF:</h3>";
    $result = $conn->query("SHOW COLUMNS FROM USUARIOS LIKE 'cpf'");
    if ($result && $result->num_rows > 0) {
        $row = $result->fetch_assoc();
        echo "<table border='1' cellpadding='5'>";
        echo "<tr><th>Campo</th><th>Tipo</th><th>Null</th><th>Key</th><th>Default</th></tr>";
        echo "<tr>";
        echo "<td>" . $row['Field'] . "</td>";
        echo "<td>" . $row['Type'] . "</td>";
        echo "<td>" . $row['Null'] . "</td>";
        echo "<td>" . $row['Key'] . "</td>";
        echo "<td>" . ($row['Default'] ?? 'NULL') . "</td>";
        echo "</tr>";
        echo "</table>";
    }
    
    // Verificar índices da tabela
    echo "<h3>5. Índices relacionados ao CPF:</h3>";
    $result = $conn->query("SHOW INDEX FROM USUARIOS WHERE Column_name = 'cpf'");
    if ($result && $result->num_rows > 0) {
        echo "<table border='1' cellpadding='5'>";
        echo "<tr><th>Key_name</th><th>Column_name</th><th>Non_unique</th><th>Null</th></tr>";
        while ($row = $result->fetch_assoc()) {
            echo "<tr>";
            echo "<td>" . $row['Key_name'] . "</td>";
            echo "<td>" . $row['Column_name'] . "</td>";
            echo "<td>" . $row['Non_unique'] . "</td>";
            echo "<td>" . ($row['Null'] ?? 'NO') . "</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "Nenhum índice encontrado para a coluna CPF<br>";
    }
    
    echo "<h3>✅ Correção da coluna CPF concluída!</h3>";
    echo "<p>Agora você pode tentar criar usuários novamente.</p>";
    
} catch (Exception $e) {
    echo "<h3>❌ Erro: " . $e->getMessage() . "</h3>";
}

$conn->close();
?>

<p><a href="test_users_api.php">Testar API de Usuários</a></p>
<p><a href="cadastroUsuarios.html">Ir para Cadastro de Usuários</a></p>