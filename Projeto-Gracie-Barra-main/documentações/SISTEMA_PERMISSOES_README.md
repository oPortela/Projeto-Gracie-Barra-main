# Sistema de Permissões - Manual Técnico

## Visão Geral
O Sistema de Permissões implementa controle granular de acesso às funcionalidades do sistema, garantindo que cada usuário tenha acesso apenas aos módulos e operações apropriados ao seu perfil.

## Arquitetura do Sistema

### Componentes Principais:
- **Frontend**: `js/permissions.js` - Controle de interface
- **Backend**: `api/permissions.php` - API de permissões
- **Banco de Dados**: Campo `permissoes` (JSON) na tabela USUARIOS
- **Integração**: Sistema de autenticação existente

### Fluxo de Funcionamento:
1. **Login**: Usuário autentica no sistema
2. **Carregamento**: Permissões são carregadas da API
3. **Aplicação**: Interface é ajustada conforme permissões
4. **Verificação**: Cada ação é validada antes da execução

## Estrutura de Permissões

### Módulos Principais:
```json
{
  "dashboard": true,
  "cadastros": true,
  "funcionarios": true,
  "clientes": true,
  "fornecedores": true,
  "usuarios": true,
  "estoque": true,
  "produtos": true,
  "consultar-estoque": true,
  "movimentacao": true,
  "baixa-estoque": true,
  "vendas": true,
  "nova-venda": true,
  "consultar-vendas": true,
  "relatorios": true,
  "financeiro": true,
  "configuracoes": true
}
```

### Hierarquia de Permissões:
- **Módulos Pai**: `cadastros`, `estoque`, `vendas`
- **Submódulos**: Herdam do módulo pai
- **Permissões Específicas**: Controle granular por função

## Perfis Pré-definidos

### Administrador:
```json
{
  "dashboard": true,
  "cadastros": true,
  "funcionarios": true,
  "clientes": true,
  "fornecedores": true,
  "usuarios": true,
  "estoque": true,
  "produtos": true,
  "consultar-estoque": true,
  "movimentacao": true,
  "baixa-estoque": true,
  "vendas": true,
  "nova-venda": true,
  "consultar-vendas": true,
  "relatorios": true,
  "financeiro": true,
  "configuracoes": true
}
```

### Vendedor:
```json
{
  "dashboard": true,
  "cadastros": true,
  "clientes": true,
  "vendas": true,
  "nova-venda": true,
  "consultar-vendas": true,
  "estoque": true,
  "consultar-estoque": true
}
```

### Costureira:
```json
{
  "dashboard": true,
  "estoque": true,
  "consultar-estoque": true,
  "produtos": true,
  "movimentacao": true
}
```

### Estoquista:
```json
{
  "dashboard": true,
  "estoque": true,
  "produtos": true,
  "consultar-estoque": true,
  "movimentacao": true,
  "baixa-estoque": true
}
```

## API de Permissões

### Endpoints Disponíveis:

#### GET `/api/permissions.php`
Lista todas as permissões disponíveis no sistema.

#### GET `/api/permissions.php?action=user&user_id=current`
Retorna as permissões do usuário atual.

#### GET `/api/permissions.php?action=check&permission=usuarios`
Verifica se o usuário tem uma permissão específica.

#### POST `/api/permissions.php?action=check_multiple`
Verifica múltiplas permissões de uma vez.

### Estrutura de Resposta:
```json
{
  "user_id": 1,
  "role": "administrador",
  "permissions": {
    "dashboard": true,
    "usuarios": true,
    "vendas": true
  }
}
```

## Implementação Frontend

### Classe PermissionManager:
```javascript
class PermissionManager {
  constructor() {
    this.userPermissions = {};
    this.initialized = false;
  }
  
  async init() {
    await this.loadUserPermissions();
    this.applyPermissions();
  }
  
  hasPermission(permission) {
    return this.userPermissions[permission] === true;
  }
}
```

### Uso em HTML:
```html
<!-- Ocultar elemento se não tiver permissão -->
<button data-permission="usuarios">Novo Usuário</button>

<!-- Ocultar se não tiver qualquer uma das permissões -->
<div data-permission-any="usuarios,funcionarios">Cadastros</div>

<!-- Desabilitar se não tiver permissão -->
<button data-permission-disable="usuarios">Editar</button>
```

### Uso em JavaScript:
```javascript
// Verificar permissão
if (permissionManager.hasPermission('usuarios')) {
  // Executar ação
}

// Verificar antes de executar ação
permissionManager.checkPermissionBeforeAction('usuarios', () => {
  // Ação a ser executada
});
```

## Controle por Página

### Páginas Protegidas:
- `cadastroUsuarios.html` - Requer permissão "usuarios"
- `cadastroFuncionario.html` - Requer permissão "funcionarios"
- `cadastroClientes.html` - Requer permissão "clientes"
- `cadastroProdutos.html` - Requer permissão "produtos"
- `controleEstoque.html` - Requer permissão "consultar-estoque"
- `digitarVenda.html` - Requer permissão "nova-venda"

### Redirecionamento:
Usuários sem permissão são redirecionados para `principal.html` com mensagem de erro.

## Sistema de Fallback

### Tolerância a Falhas:
```javascript
// Se API falhar, assumir permissões básicas
setFallbackPermissions() {
  const userInfo = this.getUserInfoFromSession();
  
  if (userInfo && userInfo.funcao === 'administrador') {
    // Dar permissões completas para admin
    this.userPermissions = { /* todas as permissões */ };
  } else {
    // Permissões mínimas
    this.userPermissions = { 'dashboard': true };
  }
}
```

### Detecção Inteligente:
- Verifica se usuário está em página de administração
- Assume permissões baseadas no contexto
- Logs detalhados para debug

## Segurança

### Validação Dupla:
- **Frontend**: Interface responsiva às permissões
- **Backend**: Validação em cada endpoint da API
- **Banco**: Estrutura de dados protegida

### Prevenção de Ataques:
- **Session Hijacking**: Verificação de sessão
- **CSRF**: Tokens de proteção
- **SQL Injection**: Prepared statements
- **XSS**: Sanitização de dados

### Auditoria:
- **Log de acessos**: Todas as tentativas
- **Histórico de mudanças**: Alterações de permissões
- **Monitoramento**: Atividades suspeitas

## Configuração e Manutenção

### Adicionando Nova Permissão:
1. **Backend**: Adicionar na lista de permissões
2. **Frontend**: Incluir nos perfis pré-definidos
3. **Interface**: Adicionar checkbox no formulário
4. **Validação**: Implementar verificações

### Criando Novo Perfil:
1. **Definir permissões**: JSON com configurações
2. **Adicionar preset**: No JavaScript
3. **Testar**: Validar todas as funcionalidades
4. **Documentar**: Atualizar manual

### Backup de Permissões:
```sql
-- Exportar permissões atuais
SELECT codusur, usuario, FUNCAO, permissoes 
FROM USUARIOS 
WHERE permissoes IS NOT NULL;
```

## Troubleshooting

### Problemas Comuns:

1. **Permissões não carregam**:
   ```javascript
   // Debug no console
   console.log(permissionManager.userPermissions);
   ```

2. **API retorna erro 401**:
   - Verificar se usuário está logado
   - Confirmar sessão ativa
   - Testar endpoint diretamente

3. **Interface não responde às permissões**:
   - Verificar se `permissions.js` está carregado
   - Confirmar inicialização do sistema
   - Verificar atributos `data-permission`

4. **Usuário admin sem acesso**:
   - Executar `fix_admin_permissions.php`
   - Verificar campo FUNCAO na tabela
   - Confirmar permissões no banco

### Scripts de Debug:
- `debug_permissions.php` - Diagnóstico completo
- `test_permissions.html` - Teste de interface
- Console do navegador - Logs detalhados

## Boas Práticas

### Desenvolvimento:
- **Princípio do menor privilégio**: Mínimas permissões necessárias
- **Separação de responsabilidades**: Módulos independentes
- **Validação dupla**: Frontend e backend
- **Logs detalhados**: Para auditoria

### Operacional:
- **Revisão regular**: Permissões por usuário
- **Treinamento**: Equipe sobre segurança
- **Backup**: Configurações de permissões
- **Monitoramento**: Tentativas de acesso

### Segurança:
- **Senhas fortes**: Para todos os usuários
- **Sessões seguras**: Timeout automático
- **Atualizações**: Sistema sempre atual
- **Auditoria**: Logs regulares

## Extensibilidade

### Adicionando Módulos:
1. **Definir permissões**: Novas chaves JSON
2. **Atualizar API**: Incluir na lista
3. **Frontend**: Adicionar controles
4. **Testar**: Validar funcionamento

### Integração Externa:
- **SSO**: Single Sign-On
- **LDAP**: Active Directory
- **OAuth**: Provedores externos
- **API**: Sistemas terceiros

### Personalização:
- **Perfis customizados**: Por empresa
- **Permissões temporárias**: Por período
- **Delegação**: Permissões por proxy
- **Hierarquia**: Estrutura organizacional