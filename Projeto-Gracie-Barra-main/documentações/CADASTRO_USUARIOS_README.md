# Cadastro de Usuários - Manual de Uso

## Visão Geral
A tela de Cadastro de Usuários permite gerenciar todos os usuários do sistema, incluindo criação, edição, exclusão e controle granular de permissões.

## Funcionalidades Principais

### 1. Listagem de Usuários
- **Visualização em tabela** com informações completas
- **Paginação** configurável (10, 25, 50, 100 registros por página)
- **Busca em tempo real** por nome, usuário, email ou função
- **Ordenação** por qualquer coluna (ID, Usuário, Nome, Email, Função, Status, Último Login)
- **Seleção múltipla** para operações em lote

### 2. Criação de Usuários
#### Campos Obrigatórios:
- **Nome de Usuário**: Login único no sistema
- **Nome Completo**: Nome real do usuário
- **E-mail**: Email válido e único
- **Senha**: Mínimo 6 caracteres
- **Confirmar Senha**: Deve coincidir com a senha
- **Função**: Papel do usuário no sistema

#### Campos Opcionais:
- **CPF**: Com máscara automática (000.000.000-00)
- **Status**: Ativo (padrão), Inativo ou Bloqueado

### 3. Sistema de Permissões
O sistema oferece controle granular de permissões por módulo:

#### Módulos Disponíveis:
- **Dashboard**: Acesso ao painel principal
- **Cadastros**: Gerenciar funcionários, clientes, fornecedores e usuários
- **Estoque**: Produtos, consultas, movimentação e baixas
- **Vendas**: Nova venda, consultas, relatórios e financeiro
- **Configurações**: Configurações do sistema

#### Perfis Pré-definidos:
- **Administrador**: Acesso completo a todos os módulos
- **Vendedor**: Dashboard, clientes, vendas e consulta de estoque
- **Costureira**: Dashboard, estoque e produtos
- **Estoquista**: Dashboard, estoque completo e produtos

### 4. Operações Disponíveis

#### Criar Novo Usuário:
1. Clique no botão "Novo Usuário"
2. Preencha a aba "Dados Básicos"
3. Configure as permissões na aba "Permissões"
4. Use os perfis pré-definidos ou configure manualmente
5. Clique em "Salvar"

#### Editar Usuário:
1. Clique no ícone de edição na linha do usuário
2. Modifique os dados necessários
3. Para alterar senha, preencha os campos de senha (opcional na edição)
4. Ajuste as permissões conforme necessário
5. Clique em "Salvar"

#### Excluir Usuário:
1. Clique no ícone de exclusão na linha do usuário
2. Confirme a exclusão no modal
3. **Nota**: Não é possível excluir o último administrador do sistema

#### Exportar Dados:
1. Clique no botão "Exportar"
2. Os dados serão baixados em formato CSV

## Validações e Regras de Negócio

### Validações de Cadastro:
- **Nome de usuário único**: Não pode haver duplicatas
- **Email único**: Cada email só pode ser usado uma vez
- **CPF único**: Se informado, não pode haver duplicatas
- **Senha forte**: Mínimo 6 caracteres
- **Confirmação de senha**: Deve ser idêntica à senha

### Regras de Permissões:
- **Administradores**: Sempre têm acesso completo
- **Hierarquia**: Permissões pai incluem automaticamente as filhas
- **Segurança**: Usuários só veem funcionalidades que têm permissão

### Regras de Exclusão:
- **Último admin**: Sistema impede exclusão do último administrador
- **Confirmação**: Sempre solicita confirmação antes de excluir
- **Irreversível**: Exclusão não pode ser desfeita

## Interface do Usuário

### Layout:
- **Sidebar esquerda**: Menu de navegação principal
- **Submenu**: Opções específicas de cadastro
- **Área principal**: Tabela de usuários e controles
- **Modal**: Formulário de cadastro/edição

### Responsividade:
- **Desktop**: Layout completo com sidebar fixa
- **Tablet**: Sidebar retrátil
- **Mobile**: Menu hambúrguer e layout adaptado

## Tecnologias Utilizadas

### Frontend:
- **HTML5**: Estrutura semântica
- **CSS3**: Estilização moderna com variáveis CSS
- **JavaScript ES6+**: Funcionalidades interativas
- **Fetch API**: Comunicação com backend

### Backend:
- **PHP 7.4+**: Lógica de negócio
- **MySQL**: Banco de dados
- **JSON**: Formato de dados para permissões

## Arquivos Relacionados

### Frontend:
- `cadastroUsuarios.html` - Interface principal
- `css/cadastroUsuarios.css` - Estilos específicos
- `js/cadastroUsuarios.js` - Lógica JavaScript
- `js/permissions.js` - Sistema de permissões

### Backend:
- `api/users.php` - API de usuários
- `api/permissions.php` - API de permissões
- `api/connection.php` - Conexão com banco
- `api/authentication.php` - Autenticação

### Banco de Dados:
- Tabela: `USUARIOS`
- Campos principais: codusur, usuario, nome, email, senha, FUNCAO, permissoes, status

## Troubleshooting

### Problemas Comuns:

1. **Erro "CPF duplicado"**:
   - Execute o script `fix_cpf_column.php`
   - Verifique se há CPFs vazios duplicados

2. **Permissões não carregam**:
   - Verifique se o usuário está logado
   - Execute `debug_permissions.php` para diagnóstico

3. **Não consegue criar usuário**:
   - Verifique campos obrigatórios
   - Confirme se email/usuário não existem
   - Verifique logs do console (F12)

4. **Tabela não carrega**:
   - Verifique conexão com banco
   - Execute `check_database.php`
   - Confirme estrutura da tabela USUARIOS

### Scripts de Manutenção:
- `fix_cpf_column.php` - Corrige problemas com CPF
- `update_usuarios_table.php` - Atualiza estrutura da tabela
- `check_database.php` - Verifica integridade do banco
- `test_users_api.php` - Testa API de usuários
- `debug_permissions.php` - Debug do sistema de permissões

## Segurança

### Medidas Implementadas:
- **Hash de senhas**: Usando password_hash() do PHP
- **Validação de entrada**: Sanitização de dados
- **Controle de sessão**: Verificação de autenticação
- **Permissões granulares**: Acesso baseado em função
- **Prevenção de SQL Injection**: Prepared statements
- **Validação CSRF**: Proteção contra ataques

### Boas Práticas:
- Sempre use senhas fortes
- Revise permissões regularmente
- Mantenha apenas usuários necessários ativos
- Faça backup regular dos dados
- Monitore logs de acesso

## Atualizações e Manutenção

### Logs do Sistema:
- Erros são registrados no console do navegador
- Logs PHP ficam no arquivo de erro do servidor
- Monitore tentativas de acesso não autorizado

### Backup:
- Faça backup regular da tabela USUARIOS
- Exporte configurações de permissões
- Mantenha cópia dos arquivos de configuração

### Atualizações:
- Teste sempre em ambiente de desenvolvimento
- Faça backup antes de atualizações
- Verifique compatibilidade de versões
- Execute scripts de migração quando necessário