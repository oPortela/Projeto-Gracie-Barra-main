# 🚀 Template de Sistema de Cadastro Reutilizável

Este template permite criar rapidamente sistemas de cadastro para diferentes entidades (clientes, funcionários, produtos, fornecedores, etc.) com funcionalidades completas.

## 📋 Funcionalidades Incluídas

- ✅ **CRUD Completo** - Criar, Ler, Atualizar, Deletar
- ✅ **Busca Avançada** - Pesquisa em múltiplos campos
- ✅ **Paginação** - Controles completos de navegação
- ✅ **Ordenação** - Por qualquer coluna
- ✅ **Exportação CSV** - Dados formatados
- ✅ **Interface Responsiva** - Mobile-friendly
- ✅ **Validações** - Frontend e backend
- ✅ **Sidebar Dinâmica** - Menu lateral configurável
- ✅ **Toasts** - Notificações elegantes
- ✅ **Modais** - Para formulários e confirmações

## 🛠️ Como Usar o Template

### 1. **Copiar os Arquivos Base**

```bash
# Copie os arquivos do template para sua nova entidade
cp templates/cadastro.html cadastroMinhaEntidade.html
cp templates/cadastro.js cadastroMinhaEntidade.js
cp templates/cadastro.php api/minhaEntidade.php
cp templates/cadastro.css cadastroMinhaEntidade.css
```

### 2. **Configurar a Entidade**

Crie um arquivo de configuração baseado nos exemplos:

```javascript
// config-minhaEntidade.js
const pageConfig = {
    pageTitle: 'Cadastro de Minha Entidade',
    newRecordText: 'Nova Entidade',
    apiEndpoint: './api/minhaEntidade.php',
    dataKey: 'entidades',
    recordKey: 'entidade',
    
    columns: [
        {
            field: 'id',
            label: 'ID',
            sortable: true
        },
        {
            field: 'nome',
            label: 'Nome',
            sortable: true
        }
        // ... mais colunas
    ],
    
    fields: [
        {
            name: 'nome',
            label: 'Nome',
            type: 'text',
            required: true,
            placeholder: 'Digite o nome'
        }
        // ... mais campos
    ]
};
```

### 3. **Configurar o Backend (PHP)**

Edite o arquivo PHP copiado e ajuste as configurações:

```php
// No início do arquivo PHP
$TABLE_NAME = 'minha_tabela';
$PRIMARY_KEY = 'id';

$REQUIRED_FIELDS = [
    'nome' => 'Nome é obrigatório',
    'email' => 'Email é obrigatório'
];

$UNIQUE_FIELDS = [
    'email' => 'Email já está em uso'
];

$ALLOWED_SORT_COLUMNS = ['id', 'nome', 'email'];
$SEARCH_FIELDS = ['nome', 'email'];
$SELECT_FIELDS = ['id', 'nome', 'email', 'created_at', 'updated_at'];
$DATA_FIELDS = ['nome', 'email'];
```

### 4. **Incluir a Configuração no HTML**

No final do arquivo HTML, antes do `</body>`:

```html
<script src="config-minhaEntidade.js"></script>
<script src="cadastro.js"></script>
```

### 5. **Criar a Tabela no Banco**

```sql
CREATE TABLE minha_tabela (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    status ENUM('Ativo','Inativo') DEFAULT 'Ativo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 📁 Estrutura de Arquivos

```
templates/
├── cadastro.html          # Template HTML base
├── cadastro.js            # JavaScript reutilizável
├── cadastro.php           # API PHP template
├── cadastro.css           # Estilos CSS
├── config-clientes.js     # Exemplo: Configuração para clientes
├── config-funcionarios.js # Exemplo: Configuração para funcionários
└── README.md             # Este arquivo
```

## ⚙️ Configurações Disponíveis

### **Configurações Básicas**
```javascript
{
    pageTitle: 'Título da Página',
    newRecordText: 'Novo Registro',
    editRecordText: 'Editar Registro',
    searchPlaceholder: 'Pesquisar...',
    apiEndpoint: './api/endpoint.php',
    dataKey: 'dados',
    recordKey: 'registro'
}
```

### **Configuração de Colunas**
```javascript
columns: [
    {
        field: 'nome_campo',      // Nome do campo no banco
        label: 'Rótulo',          // Texto exibido na tabela
        sortable: true,           // Se permite ordenação
        format: Utils.formatDate, // Função de formatação
        maxWidth: '200px'         // Largura máxima
    }
]
```

### **Configuração de Campos**
```javascript
fields: [
    {
        name: 'nome_campo',       // Nome do campo
        label: 'Rótulo',          // Label do formulário
        type: 'text',             // Tipo do input
        required: true,           // Se é obrigatório
        placeholder: 'Texto...',  // Placeholder
        options: [...]            // Para selects
    }
]
```

### **Tipos de Campo Suportados**
- `text` - Campo de texto
- `email` - Campo de email
- `tel` - Campo de telefone
- `date` - Campo de data
- `number` - Campo numérico
- `textarea` - Área de texto
- `select` - Lista de seleção

## 🎨 Personalização de Estilos

O CSS está organizado com variáveis CSS para fácil personalização:

```css
:root {
    --primary: #317dc3;
    --secondary: #cd0303;
    --background: #f8fafc;
    --text-primary: #1e293b;
    /* ... mais variáveis */
}
```

## 🔧 Utilitários Disponíveis

O template inclui utilitários prontos:

```javascript
Utils.formatDate(date)          // Formatar data
Utils.formatCpfCnpj(value)      // Formatar CPF/CNPJ
Utils.formatPhone(value)        // Formatar telefone
Utils.formatCurrency(value)     // Formatar moeda
Utils.validateEmail(email)      // Validar email
Utils.sanitizeForCSV(value)     // Sanitizar para CSV
```

## 📱 Responsividade

O template é totalmente responsivo com breakpoints:
- **Desktop**: > 1024px
- **Tablet**: 768px - 1024px
- **Mobile**: < 768px

## 🔒 Segurança

Recursos de segurança incluídos:
- Validação de dados no frontend e backend
- Sanitização de entradas
- Headers CORS configurados
- Prepared statements no PHP
- Verificação de duplicidade

## 📊 Exemplos Prontos

### **Clientes**
- Campos: Nome, Email, CPF/CNPJ, Telefone, Endereço
- Validações: Email único, CPF/CNPJ único
- Formatação: CPF/CNPJ, telefone

### **Funcionários**
- Campos: Nome, Email, Cargo, Departamento, Salário
- Validações: Email único, salário numérico
- Formatação: Moeda, data de admissão

## 🚀 Próximos Passos

1. **Copie o template**
2. **Configure sua entidade**
3. **Ajuste o backend**
4. **Crie a tabela no banco**
5. **Teste e personalize**

## 💡 Dicas

- Use nomes consistentes entre frontend e backend
- Sempre valide dados no servidor
- Teste a responsividade em diferentes dispositivos
- Personalize as mensagens de erro
- Adicione índices no banco para campos de busca

---

**🎯 Com este template, você pode criar sistemas de cadastro completos em minutos!**

Qualquer dúvida, consulte os exemplos de configuração incluídos.