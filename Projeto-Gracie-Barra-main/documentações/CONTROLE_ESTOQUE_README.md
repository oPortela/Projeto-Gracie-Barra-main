# Controle de Estoque - Manual de Uso

## Visão Geral
O sistema de Controle de Estoque permite gerenciar produtos, quantidades, movimentações e relatórios de estoque de forma integrada e eficiente.

## Funcionalidades Principais

### 1. Consulta de Estoque
- **Visualização em tempo real** de todos os produtos
- **Busca avançada** por código, nome, categoria ou fornecedor
- **Filtros múltiplos** para refinar resultados
- **Alertas de estoque baixo** com indicadores visuais
- **Histórico de movimentações** por produto

### 2. Cadastro de Produtos
#### Informações Básicas:
- **Código do Produto**: Identificador único
- **Nome**: Descrição do produto
- **Categoria**: Classificação do item
- **Fornecedor**: Empresa fornecedora
- **Unidade de Medida**: UN, KG, M, L, etc.

#### Controle de Estoque:
- **Quantidade Atual**: Estoque disponível
- **Estoque Mínimo**: Ponto de reposição
- **Estoque Máximo**: Limite de armazenamento
- **Localização**: Posição no estoque

#### Informações Comerciais:
- **Preço de Custo**: Valor de aquisição
- **Preço de Venda**: Valor para cliente
- **Margem de Lucro**: Calculada automaticamente
- **Status**: Ativo, Inativo, Descontinuado

### 3. Movimentações de Estoque
#### Tipos de Movimentação:
- **Entrada**: Compras, devoluções, ajustes positivos
- **Saída**: Vendas, perdas, ajustes negativos
- **Transferência**: Entre locais de armazenamento
- **Inventário**: Contagem e ajustes

#### Controles:
- **Data e Hora**: Timestamp automático
- **Usuário**: Responsável pela movimentação
- **Motivo**: Justificativa da operação
- **Documento**: Nota fiscal, pedido, etc.

## Operações Disponíveis

### Consultar Estoque:
1. Acesse "Estoque" > "Consultar Estoque"
2. Use filtros para refinar busca
3. Visualize informações detalhadas
4. Clique em produto para ver histórico

### Cadastrar Produto:
1. Acesse "Estoque" > "Cadastrar Produto"
2. Preencha informações básicas
3. Configure parâmetros de estoque
4. Defina preços e margem
5. Salve o cadastro

### Registrar Movimentação:
1. Selecione o produto
2. Escolha tipo de movimentação
3. Informe quantidade
4. Adicione justificativa
5. Confirme a operação

### Gerar Relatórios:
1. Acesse área de relatórios
2. Selecione período desejado
3. Escolha filtros específicos
4. Gere e exporte relatório

## Alertas e Indicadores

### Alertas de Estoque:
- **🔴 Estoque Crítico**: Abaixo do mínimo
- **🟡 Estoque Baixo**: Próximo ao mínimo
- **🟢 Estoque Normal**: Dentro dos parâmetros
- **🔵 Estoque Alto**: Acima do máximo

### Indicadores Visuais:
- **Cores**: Sistema de cores para status
- **Ícones**: Símbolos intuitivos
- **Badges**: Contadores e alertas
- **Gráficos**: Visualização de tendências

## Relatórios Disponíveis

### Relatório de Estoque Atual:
- Lista completa de produtos
- Quantidades disponíveis
- Valores em estoque
- Status de cada item

### Relatório de Movimentações:
- Histórico por período
- Entradas e saídas
- Responsáveis pelas operações
- Documentos relacionados

### Relatório de Produtos em Falta:
- Itens com estoque zerado
- Produtos abaixo do mínimo
- Sugestões de reposição
- Impacto nas vendas

### Relatório Financeiro:
- Valor total do estoque
- Custo médio dos produtos
- Margem de lucro por categoria
- Análise de rentabilidade

## Controles de Segurança

### Permissões por Função:
- **Consultar Estoque**: Visualizar informações
- **Cadastrar Produtos**: Criar novos itens
- **Movimentar Estoque**: Registrar entradas/saídas
- **Relatórios**: Gerar e exportar dados
- **Configurações**: Ajustar parâmetros

### Auditoria:
- **Log de operações**: Todas as ações registradas
- **Rastreabilidade**: Histórico completo
- **Responsabilidade**: Usuário identificado
- **Integridade**: Validação de dados

## Interface do Sistema

### Tela Principal:
- **Dashboard**: Visão geral do estoque
- **Filtros**: Busca e refinamento
- **Tabela**: Lista de produtos
- **Ações**: Botões de operação

### Formulários:
- **Campos organizados**: Agrupamento lógico
- **Validação em tempo real**: Feedback imediato
- **Ajuda contextual**: Dicas e orientações
- **Navegação intuitiva**: Fluxo natural

## Tecnologias Utilizadas

### Frontend:
- **HTML5**: Estrutura moderna
- **CSS3**: Estilização responsiva
- **JavaScript**: Interatividade
- **Charts.js**: Gráficos e relatórios

### Backend:
- **PHP**: Lógica de negócio
- **MySQL**: Banco de dados
- **API REST**: Comunicação padronizada

## Arquivos do Sistema

### Frontend:
- `controleEstoque.html` - Interface principal
- `css/controleEstoque.css` - Estilos
- `js/controleEstoque.js` - Funcionalidades

### Backend:
- `api/products.php` - API de produtos
- `api/stock.php` - API de estoque
- `api/movements.php` - API de movimentações

### Banco de Dados:
- `PRODUTOS` - Cadastro de produtos
- `ESTOQUE` - Controle de quantidades
- `MOVIMENTACOES` - Histórico de operações

## Configurações do Sistema

### Parâmetros Globais:
- **Moeda padrão**: Real (R$)
- **Formato de data**: DD/MM/AAAA
- **Casas decimais**: 2 para valores
- **Fuso horário**: Brasília (GMT-3)

### Alertas:
- **Estoque mínimo**: Configurável por produto
- **Notificações**: Email automático
- **Frequência**: Diária, semanal, mensal
- **Destinatários**: Gestores responsáveis

## Integração com Outros Módulos

### Vendas:
- **Baixa automática**: Ao confirmar venda
- **Verificação**: Disponibilidade antes da venda
- **Reserva**: Produtos em orçamentos
- **Histórico**: Produtos mais vendidos

### Compras:
- **Sugestão de compra**: Baseada em estoque mínimo
- **Entrada automática**: Ao receber mercadoria
- **Controle de fornecedores**: Histórico de compras
- **Análise de preços**: Variação de custos

## Backup e Manutenção

### Backup Automático:
- **Frequência**: Diária
- **Retenção**: 30 dias
- **Localização**: Servidor seguro
- **Verificação**: Integridade dos dados

### Manutenção Preventiva:
- **Limpeza de logs**: Mensal
- **Otimização**: Índices do banco
- **Atualização**: Versões do sistema
- **Monitoramento**: Performance

## Troubleshooting

### Problemas Comuns:

1. **Estoque negativo**:
   - Verificar movimentações
   - Ajustar através de inventário
   - Revisar configurações

2. **Diferenças no inventário**:
   - Conferir contagem física
   - Verificar movimentações não registradas
   - Ajustar através do sistema

3. **Relatórios inconsistentes**:
   - Verificar filtros aplicados
   - Confirmar período selecionado
   - Atualizar cache do sistema

4. **Lentidão no sistema**:
   - Verificar conexão de internet
   - Limpar cache do navegador
   - Contatar suporte técnico

### Soluções Rápidas:
- **F5**: Atualizar página
- **Ctrl+F5**: Recarregar completamente
- **F12**: Verificar erros no console
- **Logout/Login**: Renovar sessão

## Boas Práticas

### Operacionais:
- **Inventário regular**: Mensal ou trimestral
- **Documentação**: Todas as movimentações
- **Treinamento**: Equipe atualizada
- **Procedimentos**: Padronização de processos

### Técnicas:
- **Backup regular**: Dados protegidos
- **Atualizações**: Sistema sempre atual
- **Monitoramento**: Performance constante
- **Segurança**: Acesso controlado

### Gestão:
- **Análise de dados**: Relatórios regulares
- **Otimização**: Melhoria contínua
- **Planejamento**: Baseado em histórico
- **Controle**: Indicadores de performance