// Configuração para Cadastro de Funcionários
// Exemplo de como adaptar o template para outra entidade

const pageConfig = {
    // Configurações básicas da página
    pageTitle: 'Cadastro de Funcionários',
    newRecordText: 'Novo Funcionário',
    editRecordText: 'Editar Funcionário',
    searchPlaceholder: 'Pesquisar funcionários...',
    
    // Configurações da API
    apiEndpoint: './api/employees.php',
    dataKey: 'employees',
    recordKey: 'employee',
    
    // Configurações de exportação
    exportFileName: 'funcionarios',
    
    // Ordenação padrão
    defaultSort: 'name',
    
    // Valores padrão para novos registros
    defaultValues: {
        status: 'Ativo',
        hire_date: new Date().toISOString().split('T')[0]
    },
    
    // Mensagens personalizadas
    createSuccessMessage: 'Funcionário criado com sucesso!',
    updateSuccessMessage: 'Funcionário atualizado com sucesso!',
    deleteConfirmationMessage: 'Tem certeza que deseja excluir este funcionário?',
    
    // Configuração das colunas da tabela
    columns: [
        {
            field: 'id',
            label: 'ID',
            sortable: true
        },
        {
            field: 'name',
            label: 'Nome',
            sortable: true
        },
        {
            field: 'email',
            label: 'E-mail',
            sortable: true
        },
        {
            field: 'phone',
            label: 'Telefone',
            sortable: true,
            format: Utils.formatPhone
        },
        {
            field: 'position',
            label: 'Cargo',
            sortable: true
        },
        {
            field: 'department',
            label: 'Departamento',
            sortable: true
        },
        {
            field: 'salary',
            label: 'Salário',
            sortable: true,
            format: Utils.formatCurrency
        },
        {
            field: 'hire_date',
            label: 'Data Admissão',
            sortable: true,
            format: Utils.formatDate
        },
        {
            field: 'status',
            label: 'Status',
            sortable: true
        }
    ],
    
    // Configuração dos campos do formulário
    fields: [
        {
            name: 'name',
            label: 'Nome',
            type: 'text',
            required: true,
            placeholder: 'Digite o nome completo'
        },
        {
            name: 'email',
            label: 'E-mail',
            type: 'email',
            required: true,
            placeholder: 'Digite o e-mail'
        },
        {
            name: 'phone',
            label: 'Telefone',
            type: 'tel',
            required: true,
            placeholder: '(11) 99999-9999'
        },
        {
            name: 'position',
            label: 'Cargo',
            type: 'select',
            required: true,
            options: [
                { value: '', label: 'Selecione o cargo' },
                { value: 'Instrutor', label: 'Instrutor' },
                { value: 'Recepcionista', label: 'Recepcionista' },
                { value: 'Gerente', label: 'Gerente' },
                { value: 'Coordenador', label: 'Coordenador' },
                { value: 'Auxiliar Administrativo', label: 'Auxiliar Administrativo' },
                { value: 'Assistente Financeiro', label: 'Assistente Financeiro' },
                { value: 'Zelador', label: 'Zelador' },
                { value: 'Outro', label: 'Outro' }
            ]
        },
        {
            name: 'department',
            label: 'Departamento',
            type: 'select',
            required: true,
            options: [
                { value: '', label: 'Selecione o departamento' },
                { value: 'Ensino', label: 'Ensino' },
                { value: 'Administrativo', label: 'Administrativo' },
                { value: 'Financeiro', label: 'Financeiro' },
                { value: 'Manutenção', label: 'Manutenção' },
                { value: 'Atendimento', label: 'Atendimento' }
            ]
        },
        {
            name: 'salary',
            label: 'Salário',
            type: 'number',
            required: true,
            placeholder: '0.00',
            step: '0.01'
        },
        {
            name: 'hire_date',
            label: 'Data de Admissão',
            type: 'date',
            required: true
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            required: false,
            options: [
                { value: 'Ativo', label: 'Ativo' },
                { value: 'Inativo', label: 'Inativo' },
                { value: 'Férias', label: 'Férias' },
                { value: 'Licença', label: 'Licença' }
            ]
        }
    ],
    
    // Dados iniciais (fallback quando API não funciona)
    initialData: [
        {
            id: 1,
            name: 'João Silva',
            email: 'joao.silva@empresa.com',
            phone: '(11) 99999-9999',
            position: 'Instrutor',
            department: 'Ensino',
            salary: 3500.00,
            hire_date: '2023-01-15',
            status: 'Ativo'
        },
        {
            id: 2,
            name: 'Maria Santos',
            email: 'maria.santos@empresa.com',
            phone: '(11) 88888-8888',
            position: 'Recepcionista',
            department: 'Administrativo',
            salary: 2200.00,
            hire_date: '2023-02-20',
            status: 'Ativo'
        },
        {
            id: 3,
            name: 'Pedro Oliveira',
            email: 'pedro.oliveira@empresa.com',
            phone: '(11) 77777-7777',
            position: 'Gerente',
            department: 'Administrativo',
            salary: 5500.00,
            hire_date: '2022-11-10',
            status: 'Ativo'
        }
    ]
};