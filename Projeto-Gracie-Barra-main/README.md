# Sistema de Gestão Gracie Barra

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![PHP](https://img.shields.io/badge/PHP-7.4+-777BB4?logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)

## 📋 Sobre o Projeto

O Sistema de Gestão Gracie Barra é uma solução completa para gerenciamento de academias e estabelecimentos comerciais, oferecendo módulos integrados para controle de usuários, funcionários, clientes, estoque, vendas e relatórios.

### 🎯 Objetivos
- **Centralizar** todas as operações em uma única plataforma
- **Automatizar** processos manuais e repetitivos
- **Controlar** acesso através de sistema de permissões granular
- **Facilitar** a tomada de decisões com relatórios detalhados
- **Garantir** segurança e integridade dos dados

## 🚀 Funcionalidades Principais

### 👥 Gestão de Usuários
- ✅ Cadastro completo com sistema de permissões
- ✅ Controle granular de acesso por módulo
- ✅ Perfis pré-definidos (Admin, Vendedor, Costureira, Estoquista)
- ✅ Autenticação segura com hash de senhas
- ✅ Auditoria completa de ações

### 👨‍💼 Gestão de Funcionários
- ✅ Cadastro completo com dados pessoais e profissionais
- ✅ Controle de cargos e departamentos
- ✅ Gestão de salários e datas de admissão
- ✅ Status de funcionários (Ativo, Férias, Licença)
- ✅ Relatórios de RH

### 👤 Gestão de Clientes
- ✅ Cadastro detalhado com CPF/CNPJ
- ✅ Histórico de compras e relacionamento
- ✅ Controle de status e preferências
- ✅ Integração com sistema de vendas
- ✅ Relatórios de fidelização

### 📦 Controle de Estoque
- ✅ Cadastro completo de produtos
- ✅ Controle de entrada e saída
- ✅ Alertas de estoque mínimo
- ✅ Movimentações com auditoria
- ✅ Relatórios de giro e valorização

### 💰 Sistema de Vendas
- ✅ PDV completo e intuitivo
- ✅ Múltiplas formas de pagamento
- ✅ Controle de orçamentos
- ✅ Integração automática com estoque
- ✅ Relatórios de vendas e comissões

### 🔐 Sistema de Permissões
- ✅ Controle granular por funcionalidade
- ✅ Perfis personalizáveis
- ✅ Segurança em múltiplas camadas
- ✅ Auditoria de acessos
- ✅ Interface responsiva às permissões

## 🛠️ Tecnologias Utilizadas

### Backend
- **PHP 7.4+** - Linguagem principal do servidor
- **MySQL 8.0+** - Banco de dados relacional
- **MySQLi** - Interface de banco de dados
- **JSON** - Formato de dados para APIs
- **Session Management** - Controle de sessões

### Frontend
- **HTML5** - Estrutura semântica moderna
- **CSS3** - Estilização com variáveis CSS e Flexbox/Grid
- **JavaScript ES6+** - Funcionalidades interativas
- **Fetch API** - Comunicação assíncrona
- **Responsive Design** - Adaptação a diferentes dispositivos

### Arquitetura
- **MVC Pattern** - Separação de responsabilidades
- **REST API** - Comunicação padronizada
- **Single Page Application** - Experiência fluida
- **Progressive Enhancement** - Funcionalidade incremental

## 📁 Estrutura do Projeto

```
Projeto-Gracie-Barra/
├── 📁 api/                     # APIs do backend
│   ├── authentication.php     # Sistema de autenticação
│   ├── users.php              # API de usuários
│   ├── employees.php          # API de funcionários
│   ├── clients.php            # API de clientes
│   ├── products.php           # API de produtos
│   ├── sales.php              # API de vendas
│   ├── permissions.php        # API de permissões
│   └── connection.php         # Conexão com banco
├── 📁 css/                     # Estilos CSS
│   ├── cadastroUsuarios.css   # Estilos do cadastro de usuários
│   ├── cadastroFuncionario.css # Estilos do cadastro de funcionários
│   ├── cadastroClientes.css   # Estilos do cadastro de clientes
│   └── ...                    # Outros arquivos CSS
├── 📁 js/                      # Scripts JavaScript
│   ├── cadastroUsuarios.js    # Lógica do cadastro de usuários
│   ├── cadastroFuncionarios.js # Lógica do cadastro de funcionários
│   ├── cadastroClientes.js    # Lógica do cadastro de clientes
│   ├── permissions.js         # Sistema de permissões
│   └── ...                    # Outros scripts
├── 📁 database/               # Scripts de banco de dados
│   ├── create_database.sql    # Criação do banco
│   ├── usuarios_table.sql     # Tabela de usuários
│   ├── update_users_permissions.sql # Atualização de permissões
│   └── ...                    # Outros scripts SQL
├── 📁 documentações/          # Documentação do sistema
│   ├── CADASTRO_USUARIOS_README.md
│   ├── CADASTRO_FUNCIONARIOS_README.md
│   ├── CONTROLE_ESTOQUE_README.md
│   ├── SISTEMA_VENDAS_README.md
│   └── SISTEMA_PERMISSOES_README.md
├── 📁 assets/                 # Recursos estáticos
│   ├── logo.png              # Logo da empresa
│   └── products/             # Imagens de produtos
├── 📄 cadastroUsuarios.html   # Tela de cadastro de usuários
├── 📄 cadastroFuncionario.html # Tela de cadastro de funcionários
├── 📄 cadastroClientes.html   # Tela de cadastro de clientes
├── 📄 controleEstoque.html    # Tela de controle de estoque
├── 📄 digitarVenda.html       # Tela de vendas
├── 📄 principal.html          # Dashboard principal
├── 📄 login.html              # Tela de login
└── 📄 README.md               # Este arquivo
```

## 🔧 Instalação e Configuração

### Pré-requisitos
- **XAMPP/WAMP/LAMP** - Servidor local com Apache, PHP e MySQL
- **PHP 7.4+** - Versão mínima requerida
- **MySQL 8.0+** - Banco de dados
- **Navegador moderno** - Chrome, Firefox, Safari, Edge

### Passo a Passo

1. **Clone o repositório**
   ```bash
   git clone https://github.com/seu-usuario/Projeto-Gracie-Barra.git
   cd Projeto-Gracie-Barra
   ```

2. **Configure o servidor web**
   - Coloque os arquivos na pasta `htdocs` (XAMPP) ou `www` (WAMP)
   - Inicie Apache e MySQL

3. **Configure o banco de dados**
   ```sql
   -- Criar banco de dados
   CREATE DATABASE GRACIEBARRA;
   USE GRACIEBARRA;
   
   -- Executar scripts na ordem:
   source database/create_database.sql;
   source database/usuarios_table.sql;
   source database/update_users_permissions.sql;
   ```

4. **Configure a conexão**
   - Edite `api/connection.php` com suas credenciais do MySQL
   ```php
   $servername = "localhost";
   $username = "root";
   $password = "";
   $dbname = "GRACIEBARRA";
   ```

5. **Execute scripts de configuração**
   - Acesse: `http://localhost/Projeto-Gracie-Barra/update_usuarios_table.php`
   - Acesse: `http://localhost/Projeto-Gracie-Barra/fix_admin_permissions.php`

6. **Teste o sistema**
   - Acesse: `http://localhost/Projeto-Gracie-Barra/login.html`
   - Use as credenciais padrão ou crie um usuário admin

## 👤 Usuário Padrão

Após a instalação, você pode criar um usuário administrador ou usar as credenciais padrão se configuradas:

- **Usuário**: admin
- **Senha**: (definida durante a instalação)
- **Perfil**: Administrador (acesso completo)

## 📖 Documentação Detalhada

Cada módulo do sistema possui documentação específica na pasta `documentações/`:

- 📄 [**Cadastro de Usuários**](documentações/CADASTRO_USUARIOS_README.md) - Sistema completo de gestão de usuários
- 📄 [**Cadastro de Funcionários**](documentações/CADASTRO_FUNCIONARIOS_README.md) - Gestão de recursos humanos
- 📄 [**Controle de Estoque**](documentações/CONTROLE_ESTOQUE_README.md) - Gestão completa de produtos e estoque
- 📄 [**Sistema de Vendas**](documentações/SISTEMA_VENDAS_README.md) - PDV e gestão comercial
- 📄 [**Sistema de Permissões**](documentações/SISTEMA_PERMISSOES_README.md) - Controle de acesso granular

## 🔒 Segurança

### Medidas Implementadas
- **Autenticação segura** com hash de senhas (PHP password_hash)
- **Controle de sessões** com timeout automático
- **Validação de entrada** em todos os formulários
- **Prepared statements** para prevenir SQL Injection
- **Sistema de permissões** granular por funcionalidade
- **Logs de auditoria** para todas as operações críticas
- **Proteção CSRF** em formulários sensíveis

### Boas Práticas
- Sempre use senhas fortes
- Mantenha o sistema atualizado
- Faça backup regular dos dados
- Monitore logs de acesso
- Revise permissões periodicamente

## 🧪 Testes e Debug

### Scripts de Teste Disponíveis
- `test_users_api.php` - Teste da API de usuários
- `debug_permissions.php` - Debug do sistema de permissões
- `check_database.php` - Verificação da integridade do banco

### Debug Frontend
- Abra o console do navegador (F12)
- Verifique a aba Network para requisições
- Use breakpoints no JavaScript para debug

### Debug Backend
- Verifique logs do PHP no servidor
- Use `error_log()` para debug personalizado
- Monitore queries SQL no MySQL

## 🤝 Contribuição

### Como Contribuir
1. **Fork** o projeto
2. **Crie** uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. **Push** para a branch (`git push origin feature/AmazingFeature`)
5. **Abra** um Pull Request

### Padrões de Código
- **PHP**: PSR-12 coding standard
- **JavaScript**: ES6+ com comentários JSDoc
- **CSS**: BEM methodology para classes
- **HTML**: Semântico e acessível

### Reportar Bugs
- Use as **Issues** do GitHub
- Inclua **passos para reproduzir**
- Adicione **screenshots** se relevante
- Especifique **ambiente** (OS, browser, versões)

## 📊 Roadmap

### Versão Atual (1.0)
- ✅ Sistema de usuários e permissões
- ✅ Cadastro de funcionários e clientes
- ✅ Controle básico de estoque
- ✅ Sistema de vendas
- ✅ Relatórios básicos

### Próximas Versões
- 🔄 **v1.1** - Relatórios avançados e dashboards
- 🔄 **v1.2** - Módulo financeiro completo
- 🔄 **v1.3** - App mobile
- 🔄 **v1.4** - Integração com APIs externas
- 🔄 **v2.0** - Arquitetura em microserviços

## 📞 Suporte

### Documentação
- **Wiki**: Documentação completa no repositório
- **Issues**: Para reportar bugs e solicitar features
- **Discussions**: Para dúvidas e discussões gerais

### Contato
- **Email**: suporte@graciebarrasystem.com
- **GitHub**: [Issues](https://github.com/seu-usuario/Projeto-Gracie-Barra/issues)
- **Documentação**: Pasta `documentações/` do projeto

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 🙏 Agradecimentos

- **Equipe Gracie Barra** - Por fornecer os requisitos e feedback
- **Comunidade PHP** - Pelas bibliotecas e recursos utilizados
- **Desenvolvedores** - Que contribuíram para o projeto
- **Usuários** - Pelo feedback e sugestões de melhoria

---

**Desenvolvido com ❤️ para a comunidade Gracie Barra**

*Sistema de Gestão Gracie Barra - Transformando a gestão de academias através da tecnologia*