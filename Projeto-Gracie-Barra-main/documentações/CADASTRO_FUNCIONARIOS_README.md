# Cadastro de Funcionários - Manual de Uso

## Visão Geral
A tela de Cadastro de Funcionários permite gerenciar todos os funcionários da empresa, incluindo informações pessoais, profissionais e controle de status.

## Funcionalidades Principais

### 1. Listagem de Funcionários
- **Visualização em tabela** com informações essenciais
- **Paginação** configurável (10, 25, 50, 100 registros por página)
- **Busca em tempo real** por nome, email, cargo ou departamento
- **Ordenação** por qualquer coluna (ID, Nome, Email, Cargo, Departamento, Salário)
- **Seleção múltipla** para operações em lote

### 2. Cadastro de Funcionários
#### Campos Obrigatórios:
- **Nome Completo**: Nome completo do funcionário
- **E-mail**: Email corporativo único
- **Telefone**: Número de contato
- **Cargo**: Função exercida na empresa
- **Departamento**: Setor de atuação
- **Salário**: Remuneração mensal
- **Data de Admissão**: Data de início na empresa

#### Campos Opcionais:
- **Status**: Ativo (padrão), Inativo, Férias, Licença

### 3. Cargos Disponíveis
- **Instrutor**: Responsável pelo ensino
- **Recepcionista**: Atendimento ao público
- **Gerente**: Gestão de equipes
- **Coordenador**: Coordenação de atividades
- **Auxiliar Administrativo**: Suporte administrativo
- **Assistente Financeiro**: Suporte financeiro
- **Zelador**: Manutenção e limpeza
- **Outro**: Para cargos não listados

### 4. Departamentos
- **Ensino**: Atividades educacionais
- **Administrativo**: Gestão e administração
- **Financeiro**: Controle financeiro
- **Manutenção**: Conservação e limpeza
- **Atendimento**: Relacionamento com clientes

## Operações Disponíveis

### Criar Novo Funcionário:
1. Clique no botão "Novo Funcionário"
2. Preencha todos os campos obrigatórios
3. Selecione cargo e departamento
4. Informe salário e data de admissão
5. Defina status (padrão: Ativo)
6. Clique em "Salvar"

### Editar Funcionário:
1. Clique no ícone de edição na linha do funcionário
2. Modifique os dados necessários
3. Atualize informações conforme mudanças
4. Clique em "Salvar"

### Excluir Funcionário:
1. Clique no ícone de exclusão na linha do funcionário
2. Confirme a exclusão no modal de confirmação
3. **Atenção**: Esta ação é irreversível

### Exportar Dados:
1. Clique no botão "Exportar"
2. Os dados serão baixados em formato CSV
3. Inclui todas as informações visíveis na tabela

## Validações e Regras de Negócio

### Validações de Cadastro:
- **Email único**: Cada email só pode ser usado uma vez
- **Telefone obrigatório**: Formato (11) 99999-9999
- **Salário**: Deve ser um valor numérico positivo
- **Data de admissão**: Não pode ser futura
- **Campos obrigatórios**: Todos devem ser preenchidos

### Status dos Funcionários:
- **Ativo**: Funcionário em atividade normal
- **Inativo**: Funcionário afastado temporariamente
- **Férias**: Funcionário em período de férias
- **Licença**: Funcionário em licença médica ou outras

### Regras de Negócio:
- **Histórico**: Manter registro de alterações
- **Privacidade**: Dados pessoais protegidos
- **Auditoria**: Log de todas as operações

## Interface do Usuário

### Layout:
- **Sidebar esquerda**: Menu de navegação
- **Submenu**: Opções de cadastro
- **Header**: Busca e botões de ação
- **Tabela principal**: Lista de funcionários
- **Modal**: Formulário de cadastro/edição
- **Paginação**: Controles na parte inferior

### Elementos Visuais:
- **Ícones intuitivos**: Para cada ação
- **Cores consistentes**: Seguindo padrão do sistema
- **Feedback visual**: Para ações do usuário
- **Responsividade**: Adaptação a diferentes telas

## Tecnologias Utilizadas

### Frontend:
- **HTML5**: Estrutura semântica
- **CSS3**: Estilização com variáveis CSS
- **JavaScript ES6+**: Interatividade
- **Fetch API**: Comunicação assíncrona

### Backend:
- **PHP**: Lógica de negócio
- **MySQL**: Armazenamento de dados
- **JSON**: Formato de resposta da API

## Arquivos Relacionados

### Frontend:
- `cadastroFuncionario.html` - Interface principal
- `css/cadastroFuncionario.css` - Estilos específicos
- `js/cadastroFuncionarios.js` - Lógica JavaScript

### Backend:
- `api/employees.php` - API de funcionários
- `api/connection.php` - Conexão com banco
- `api/authentication.php` - Controle de acesso

### Banco de Dados:
- Tabela: `FUNCIONARIOS` ou `EMPLOYEES`
- Campos: id, nome, email, telefone, cargo, departamento, salario, data_admissao, status

## Relatórios e Exportação

### Dados Exportados:
- ID do funcionário
- Nome completo
- Email
- Telefone
- Cargo
- Departamento
- Salário
- Data de admissão
- Status atual

### Formato de Exportação:
- **CSV**: Compatível com Excel e outros softwares
- **Codificação**: UTF-8 para caracteres especiais
- **Separador**: Vírgula padrão

## Segurança e Privacidade

### Proteção de Dados:
- **LGPD**: Conformidade com lei de proteção de dados
- **Acesso restrito**: Apenas usuários autorizados
- **Criptografia**: Dados sensíveis protegidos
- **Auditoria**: Log de acessos e modificações

### Permissões Necessárias:
- **Visualizar**: Permissão "funcionarios"
- **Criar**: Permissão "funcionarios"
- **Editar**: Permissão "funcionarios"
- **Excluir**: Permissão "funcionarios"
- **Exportar**: Permissão "funcionarios"

## Troubleshooting

### Problemas Comuns:

1. **Não consegue salvar funcionário**:
   - Verifique campos obrigatórios
   - Confirme formato do email
   - Verifique se email já existe

2. **Erro de permissão**:
   - Confirme se usuário tem permissão "funcionarios"
   - Verifique se está logado corretamente

3. **Tabela não carrega**:
   - Verifique conexão com internet
   - Confirme se API está funcionando
   - Verifique logs do console (F12)

4. **Exportação falha**:
   - Verifique se há dados para exportar
   - Confirme permissões do navegador
   - Tente com menos registros

### Soluções:
- **Limpar cache**: Ctrl+F5 para recarregar
- **Verificar console**: F12 para ver erros
- **Testar API**: Usar ferramentas de desenvolvimento
- **Contatar suporte**: Se problemas persistirem

## Manutenção

### Backup Regular:
- Exportar dados mensalmente
- Manter cópias de segurança
- Verificar integridade dos dados

### Limpeza de Dados:
- Remover funcionários inativos antigos
- Atualizar informações desatualizadas
- Verificar duplicatas

### Atualizações:
- Manter sistema atualizado
- Testar novas funcionalidades
- Treinar usuários em mudanças

## Boas Práticas

### Cadastro:
- Preencher todos os campos obrigatórios
- Usar emails corporativos
- Manter dados atualizados
- Verificar informações antes de salvar

### Gestão:
- Revisar dados regularmente
- Manter status atualizados
- Fazer backup periódico
- Treinar equipe no uso do sistema

### Segurança:
- Não compartilhar credenciais
- Fazer logout ao sair
- Reportar problemas de acesso
- Seguir políticas da empresa