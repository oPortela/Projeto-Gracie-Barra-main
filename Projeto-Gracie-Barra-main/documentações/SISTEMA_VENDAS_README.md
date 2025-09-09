# Sistema de Vendas - Manual de Uso

## Visão Geral
O Sistema de Vendas permite registrar, gerenciar e acompanhar todas as vendas da empresa, desde a criação do orçamento até a finalização da venda e controle financeiro.

## Funcionalidades Principais

### 1. Nova Venda
- **Seleção de cliente**: Busca e cadastro rápido
- **Adição de produtos**: Com verificação de estoque
- **Cálculo automático**: Subtotais, descontos e total
- **Formas de pagamento**: À vista, parcelado, cartão
- **Finalização**: Confirmação e baixa no estoque

### 2. Consulta de Vendas
- **Histórico completo**: Todas as vendas realizadas
- **Filtros avançados**: Por período, cliente, vendedor
- **Status da venda**: Orçamento, confirmada, cancelada
- **Detalhes**: Produtos, valores, pagamentos
- **Reimpressão**: Cupons e notas fiscais

### 3. Gestão de Orçamentos
- **Criação rápida**: Interface intuitiva
- **Validade**: Controle de prazo
- **Conversão**: Orçamento para venda
- **Acompanhamento**: Status e follow-up
- **Histórico**: Orçamentos por cliente

## Processo de Venda

### Passo 1: Iniciar Nova Venda
1. Clique em "Nova Venda"
2. Selecione ou cadastre cliente
3. Escolha vendedor responsável
4. Defina tipo: Venda ou Orçamento

### Passo 2: Adicionar Produtos
1. Busque produto por código ou nome
2. Verifique disponibilidade em estoque
3. Informe quantidade desejada
4. Aplique desconto se necessário
5. Adicione à lista de itens

### Passo 3: Configurar Pagamento
1. Escolha forma de pagamento
2. Configure parcelas (se aplicável)
3. Aplique desconto geral
4. Verifique total da venda

### Passo 4: Finalizar Venda
1. Revise todos os itens
2. Confirme dados do cliente
3. Processe o pagamento
4. Imprima cupom/nota fiscal
5. Entregue produtos ao cliente

## Formas de Pagamento

### À Vista:
- **Dinheiro**: Pagamento em espécie
- **PIX**: Transferência instantânea
- **Débito**: Cartão de débito
- **Desconto**: Aplicável conforme política

### Parcelado:
- **Cartão de Crédito**: 1x a 12x
- **Crediário**: Parcelamento próprio
- **Cheque**: Pré-datado
- **Boleto**: Para empresas

### Configurações:
- **Juros**: Por forma de pagamento
- **Desconto máximo**: Por usuário
- **Comissão**: Por vendedor
- **Taxa de cartão**: Automática

## Controles e Validações

### Validações de Venda:
- **Cliente obrigatório**: Para todas as vendas
- **Estoque disponível**: Verificação automática
- **Limite de crédito**: Para clientes cadastrados
- **Desconto máximo**: Conforme permissão
- **Produtos ativos**: Apenas itens disponíveis

### Controles de Estoque:
- **Reserva temporária**: Durante a venda
- **Baixa automática**: Ao finalizar
- **Verificação em tempo real**: Disponibilidade
- **Alerta de falta**: Produtos indisponíveis

### Auditoria:
- **Log de operações**: Todas as ações
- **Usuário responsável**: Identificação
- **Data e hora**: Timestamp completo
- **Alterações**: Histórico de mudanças

## Relatórios de Vendas

### Relatório Diário:
- Vendas do dia
- Total por vendedor
- Formas de pagamento
- Produtos mais vendidos

### Relatório Mensal:
- Faturamento do mês
- Comparativo com mês anterior
- Meta vs. realizado
- Análise de performance

### Relatório por Cliente:
- Histórico de compras
- Ticket médio
- Frequência de compras
- Produtos preferidos

### Relatório por Produto:
- Quantidade vendida
- Faturamento por item
- Margem de lucro
- Giro de estoque

### Relatório Financeiro:
- Contas a receber
- Vendas por forma de pagamento
- Comissões a pagar
- Fluxo de caixa

## Interface do Sistema

### Tela Principal:
- **Botões de ação**: Nova venda, consultas
- **Resumo do dia**: Vendas e metas
- **Alertas**: Pendências e avisos
- **Acesso rápido**: Funções mais usadas

### Tela de Venda:
- **Cabeçalho**: Cliente e vendedor
- **Lista de produtos**: Itens da venda
- **Totalizadores**: Subtotal, desconto, total
- **Pagamento**: Formas e parcelas
- **Ações**: Salvar, finalizar, cancelar

### Consultas:
- **Filtros**: Período, cliente, status
- **Resultados**: Lista paginada
- **Detalhes**: Visualização completa
- **Ações**: Editar, cancelar, reimprimir

## Integração com Outros Módulos

### Estoque:
- **Verificação automática**: Disponibilidade
- **Baixa em tempo real**: Ao finalizar venda
- **Reserva temporária**: Durante processo
- **Alerta de reposição**: Estoque baixo

### Financeiro:
- **Contas a receber**: Vendas parceladas
- **Fluxo de caixa**: Entradas previstas
- **Comissões**: Cálculo automático
- **Conciliação**: Pagamentos recebidos

### Clientes:
- **Histórico de compras**: Integrado
- **Limite de crédito**: Verificação
- **Dados atualizados**: Sincronização
- **Preferências**: Produtos e condições

## Configurações do Sistema

### Parâmetros de Venda:
- **Numeração**: Sequencial automática
- **Validade do orçamento**: Dias
- **Desconto máximo**: Por perfil
- **Comissão padrão**: Percentual

### Impostos e Taxas:
- **ICMS**: Por estado
- **IPI**: Por produto
- **Taxa de cartão**: Por bandeira
- **Outros impostos**: Configuráveis

### Impressão:
- **Modelo de cupom**: Personalizado
- **Dados da empresa**: Cabeçalho
- **Observações**: Rodapé padrão
- **Impressora**: Configuração

## Segurança e Permissões

### Níveis de Acesso:
- **Vendedor**: Criar e consultar próprias vendas
- **Supervisor**: Todas as vendas da equipe
- **Gerente**: Relatórios e configurações
- **Administrador**: Acesso completo

### Controles Específicos:
- **Desconto**: Limite por usuário
- **Cancelamento**: Permissão especial
- **Alteração**: Após finalização
- **Relatórios**: Conforme perfil

## Backup e Segurança

### Proteção de Dados:
- **Backup automático**: Diário
- **Criptografia**: Dados sensíveis
- **Acesso controlado**: Por usuário
- **Log de auditoria**: Todas as ações

### Recuperação:
- **Histórico**: 90 dias online
- **Arquivo**: Dados antigos
- **Restauração**: Procedimento seguro
- **Integridade**: Verificação constante

## Troubleshooting

### Problemas Comuns:

1. **Produto não encontrado**:
   - Verificar se está ativo
   - Confirmar código/nome
   - Atualizar cadastro

2. **Estoque insuficiente**:
   - Verificar quantidade disponível
   - Conferir reservas pendentes
   - Atualizar entrada de produtos

3. **Erro no pagamento**:
   - Verificar conexão com operadora
   - Confirmar dados do cartão
   - Tentar forma alternativa

4. **Impressão falha**:
   - Verificar impressora conectada
   - Conferir papel e tinta
   - Testar impressão

### Soluções:
- **Recarregar página**: F5
- **Limpar cache**: Ctrl+F5
- **Verificar console**: F12
- **Contatar suporte**: Casos complexos

## Boas Práticas

### Operacionais:
- **Conferir dados**: Antes de finalizar
- **Backup diário**: Dados protegidos
- **Treinamento**: Equipe atualizada
- **Procedimentos**: Padronizados

### Atendimento:
- **Agilidade**: Processo rápido
- **Cortesia**: Atendimento cordial
- **Precisão**: Dados corretos
- **Follow-up**: Pós-venda

### Gestão:
- **Metas claras**: Objetivos definidos
- **Acompanhamento**: Diário
- **Análise**: Relatórios regulares
- **Melhoria**: Processo contínuo

## Indicadores de Performance

### KPIs Principais:
- **Faturamento**: Diário, mensal, anual
- **Ticket médio**: Valor por venda
- **Conversão**: Orçamento para venda
- **Produtividade**: Vendas por vendedor

### Metas:
- **Individual**: Por vendedor
- **Equipe**: Por departamento
- **Empresa**: Geral
- **Produto**: Por categoria

### Análises:
- **Tendências**: Crescimento/queda
- **Sazonalidade**: Períodos específicos
- **Comparativos**: Ano anterior
- **Projeções**: Metas futuras