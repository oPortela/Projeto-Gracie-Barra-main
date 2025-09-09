# 📦 Sistema de Cadastro de Produtos

Sistema completo de cadastro e gerenciamento de produtos com interface moderna e funcionalidades avançadas.

## 🚀 Funcionalidades Implementadas

### ✅ **Interface Completa**
- **Listagem de produtos** com tabela responsiva
- **Busca avançada** por código, nome, marca ou categoria
- **Paginação** com controles completos
- **Ordenação** por qualquer coluna
- **Seleção múltipla** de produtos
- **Exportação CSV** com dados formatados

### ✅ **Formulário de Cadastro com Abas**
#### **Aba 1: Dados Básicos**
- Código do produto (obrigatório e único)
- Código de barras
- Nome do produto (obrigatório)
- Descrição detalhada
- Marca
- Categoria (com opções pré-definidas)

#### **Aba 2: Detalhes**
- Unidade de medida (UN, PC, CX, KG, M, L)
- Peso em quilogramas
- Dimensões (C x L x A)
- URL da imagem do produto
- Status (Ativo, Inativo, Descontinuado)

#### **Aba 3: Estoque**
- Preço de venda (obrigatório)
- Preço de custo
- Quantidade em estoque (obrigatório)
- Estoque mínimo
- Disponível para venda (checkbox)

### ✅ **Funcionalidades Avançadas**
- **CRUD Completo** - Criar, Ler, Atualizar, Deletar
- **Validações** no frontend e backend
- **Alertas visuais** para estoque baixo
- **Status badges** coloridos
- **Interface responsiva** para mobile
- **Toasts informativos** para feedback
- **Modais elegantes** para formulários

## 🗄️ **Estrutura do Banco de Dados**

```sql
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  brand VARCHAR(100),
  category VARCHAR(100),
  unit VARCHAR(20) NOT NULL DEFAULT 'UN',
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  cost_price DECIMAL(10,2) DEFAULT 0.00,
  stock_quantity INT NOT NULL DEFAULT 0,
  min_stock INT DEFAULT 0,
  available_for_sale TINYINT(1) NOT NULL DEFAULT 1,
  image_url VARCHAR(500),
  barcode VARCHAR(100),
  weight DECIMAL(8,3) DEFAULT 0.000,
  dimensions VARCHAR(100),
  status ENUM('Ativo','Inativo','Descontinuado') DEFAULT 'Ativo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 📁 **Arquivos do Sistema**

### **Frontend**
- `cadastroProdutos.html` - Interface principal
- `css/cadastroProdutos.css` - Estilos responsivos
- `js/cadastroProdutos.js` - Lógica da aplicação

### **Backend**
- `api/products.php` - API REST completa
- `database/products_table.sql` - Script de criação da tabela

## 🎯 **Como Usar**

### **1. Configurar Banco de Dados**
```sql
-- Execute o script SQL
SOURCE database/products_table.sql;
```

### **2. Acessar o Sistema**
```
http://localhost/cadastroProdutos.html
```

### **3. Funcionalidades Disponíveis**

#### **Cadastrar Produto**
1. Clique em "Novo Produto"
2. Preencha os dados nas 3 abas
3. Clique em "Salvar"

#### **Buscar Produtos**
- Digite na barra de pesquisa
- Busca em código, nome, marca e categoria
- Resultados em tempo real

#### **Editar Produto**
1. Clique no ícone de edição na tabela
2. Modifique os dados necessários
3. Salve as alterações

#### **Excluir Produto**
1. Clique no ícone de exclusão
2. Confirme a ação no modal

#### **Exportar Dados**
- Clique em "Exportar"
- Arquivo CSV será baixado automaticamente

## 🎨 **Características da Interface**

### **Design Moderno**
- **Sidebar responsiva** com menu de navegação
- **Cores consistentes** com o sistema
- **Ícones SVG** para melhor qualidade
- **Animações suaves** nas transições

### **Tabela Avançada**
- **Ordenação** por clique no cabeçalho
- **Status coloridos** (Ativo/Inativo/Descontinuado)
- **Alerta de estoque baixo** em vermelho
- **Hover effects** para melhor UX

### **Formulário Intuitivo**
- **Abas organizadas** por categoria
- **Validação em tempo real**
- **Campos obrigatórios** marcados
- **Checkbox customizado** para disponibilidade

## 📱 **Responsividade**

### **Desktop (>1024px)**
- Layout completo com sidebar
- Tabela com todas as colunas
- Formulário em modal grande

### **Tablet (768px-1024px)**
- Sidebar colapsável
- Tabela com scroll horizontal
- Modal adaptado

### **Mobile (<768px)**
- Menu hambúrguer
- Tabela responsiva
- Formulário em tela cheia
- Botões touch-friendly

## 🔧 **API Endpoints**

### **Listar Produtos**
```
GET /api/products.php?action=list&page=1&limit=25&sort=name&direction=asc
```

### **Obter Produto**
```
GET /api/products.php?action=get&id=1
```

### **Criar Produto**
```
POST /api/products.php
{
  "action": "create",
  "code": "PROD001",
  "name": "Produto Exemplo",
  "price": 99.99,
  "stock_quantity": 10
}
```

### **Atualizar Produto**
```
POST /api/products.php
{
  "action": "update",
  "id": 1,
  "name": "Produto Atualizado"
}
```

### **Excluir Produto**
```
POST /api/products.php
{
  "action": "delete",
  "id": 1
}
```

## 🔒 **Validações Implementadas**

### **Frontend**
- Campos obrigatórios
- Formato de números
- URLs válidas
- Valores mínimos

### **Backend**
- Código único
- Dados obrigatórios
- Tipos de dados
- Sanitização de entrada

## 🎯 **Categorias Pré-definidas**
- Processadores
- Placas de Vídeo
- Memórias
- Armazenamento
- Placas Mãe
- Fontes
- Gabinetes
- Periféricos
- Outros

## 📊 **Unidades de Medida**
- UN (Unidade)
- PC (Peça)
- CX (Caixa)
- KG (Quilograma)
- M (Metro)
- L (Litro)

## 🚀 **Próximas Melhorias Sugeridas**

1. **Upload de imagens** direto no formulário
2. **Código de barras** com leitor automático
3. **Histórico de alterações** de preços
4. **Alertas de estoque** por email
5. **Importação CSV** em lote
6. **Relatórios avançados** de produtos
7. **Integração com fornecedores**
8. **Controle de lotes** e validade

## 💡 **Dicas de Uso**

- **Códigos únicos**: Use um padrão consistente (ex: PROC001, PLACA001)
- **Imagens**: Use URLs de CDN para melhor performance
- **Estoque mínimo**: Configure alertas para reposição
- **Categorias**: Mantenha organizadas para facilitar buscas
- **Descrições**: Seja detalhado para melhor identificação

---

**✅ Sistema completo e pronto para produção!**

O cadastro de produtos oferece todas as funcionalidades necessárias para um gerenciamento profissional de inventário, com interface moderna e performance otimizada.