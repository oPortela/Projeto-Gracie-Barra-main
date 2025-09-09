// Configuração para Cadastro de Clientes
// Este arquivo mostra como configurar o template para uma entidade específica

const pageConfig = {
    // Configurações básicas da página
    pageTitle: 'Cadastro de Clientes',
    newRecordText: 'Novo Cliente',
    editRecordText: 'Editar Cliente',
    searchPlaceholder: 'Pesquisar clientes...',
    
    // Configurações da API
    apiEndpoint: './api/clients.php',
    dataKey: 'clients', // Chave dos dados na resposta da API
    recordKey: 'client', // Chave do registro individual na resposta da API
    
    // Configurações de exportação
    exportFileName: 'clientes',
    
    // Ordenação padrão
    defaultSort: 'name',
    
    // Valores padrão para novos registros
    defaultValues: {
        status: 'Ativo',
        registration_date: new Date().toISOString().split('T')[0]
    },
    
    // Mensagens personalizadas
    createSuccessMessage: 'Cliente criado com sucesso!',
    updateSuccessMessage: 'Cliente atualizado com sucesso!',
    deleteConfirmationMessage: 'Tem certeza que deseja excluir este cliente?',
    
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
            field: 'cpf_cnpj',
            label: 'CPF/CNPJ',
            sortable: true,
            format: Utils.formatCpfCnpj
        },
        {
            field: 'phone',
            label: 'Telefone',
            sortable: true,
            format: Utils.formatPhone
        },
        {
            field: 'address',
            label: 'Endereço',
            sortable: true,
            maxWidth: '200px'
        },
        {
            field: 'registration_date',
            label: 'Data Cadastro',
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
            name: 'cpf_cnpj',
            label: 'CPF/CNPJ',
            type: 'text',
            required: true,
            placeholder: '000.000.000-00 ou 00.000.000/0000-00'
        },
        {
            name: 'address',
            label: 'Endereço',
            type: 'textarea',
            required: true,
            placeholder: 'Digite o endereço completo',
            rows: 3
        },
        {
            name: 'registration_date',
            label: 'Data de Cadastro',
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
                { value: 'Suspenso', label: 'Suspenso' }
            ]
        }
    ],
    
    // Dados iniciais (fallback quando API não funciona)
    initialData: [
        {
            id: 1,
            name: 'João Silva',
            email: 'joao.silva@email.com',
            phone: '(11) 99999-9999',
            cpf_cnpj: '123.456.789-00',
            address: 'Rua das Flores, 123 - São Paulo, SP',
            registration_date: '2023-01-15',
            status: 'Ativo'
        },
        {
            id: 2,
            name: 'Maria Santos',
            email: 'maria.santos@email.com',
            phone: '(11) 88888-8888',
            cpf_cnpj: '987.654.321-00',
            address: 'Av. Paulista, 456 - São Paulo, SP',
            registration_date: '2023-02-20',
            status: 'Ativo'
        },
        {
            id: 3,
            name: 'Pedro Oliveira Ltda',
            email: 'contato@pedrooliveira.com.br',
            phone: '(11) 77777-7777',
            cpf_cnpj: '12.345.678/0001-90',
            address: 'Rua do Comércio, 789 - São Paulo, SP',
            registration_date: '2022-11-10',
            status: 'Ativo'
        }
    ]
};