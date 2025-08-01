# Tech Manager AI - Documentação do Sistema

## Visão Geral

O Tech Manager AI é um sistema completo para gestão de atendimento técnico com inteligência artificial, desenvolvido em TypeScript com arquitetura moderna e escalável.

## Estado Atual do Desenvolvimento

### ✅ Módulos Implementados
- **Portal Web Administrativo** - Funcional
- **Backend API** - Funcional
- **Sistema de Configurações** - Funcional

### ⚠️ Módulos Pendentes
- **App Mobile** - Com problemas técnicos
- **Portal do Cliente** - Planejado
- **Assistente de IA** - Planejado

## Funcionalidades Implementadas

### 1. Gestão de Técnicos

#### Backend
- **Endpoints**: `/api/technicians`
- **Operações**: GET, POST, PUT, DELETE
- **Validações**: Nome e email obrigatórios, email único

#### Frontend
- **Listagem**: Tabela com filtros e pesquisa
- **Criação/Edição**: Formulário completo via modal
- **Visualização**: Página de detalhes do técnico
- **Exclusão**: Com confirmação

#### Campos Gerenciados
- Nome, email, telefone
- Status (Ativo/Inativo)
- Qualificações (múltiplas)
- Documentos (ASO, NR-10, NR-35)
- Horário de trabalho
- Região de atuação

### 2. Gestão de Habilidades

#### Backend
- **Endpoints**: `/api/skills`
- **Operações**: GET, POST, PUT, DELETE
- **Validações**: Nome e categoria obrigatórios, nome único

#### Frontend
- **Listagem**: Tabela com filtros e pesquisa
- **Criação/Edição**: Formulário via modal
- **Exclusão**: Com confirmação

#### Campos Gerenciados
- Nome da habilidade
- Categoria
- Descrição
- Certificações necessárias

### 3. Gestão de Usuários

#### Backend
- **Endpoints**: `/api/users`
- **Operações**: GET, POST, PUT, DELETE
- **Validações**: Nome, email e papel obrigatórios, email único

#### Frontend
- **Listagem**: Tabela com filtros e pesquisa
- **Criação/Edição**: Formulário via modal
- **Exclusão**: Com confirmação

#### Campos Gerenciados
- Nome completo
- Email
- Papel (Admin, Gerente, Operador)
- Status (Ativo/Inativo)
- Data de criação
- Último login

### 4. Gestão de Clientes

#### Backend
- **Endpoints**: `/api/customers`
- **Operações**: GET, POST, PUT, DELETE
- **Validações**: Nome, email e CNPJ obrigatórios, email e CNPJ únicos

#### Frontend
- **Listagem**: Tabela com filtros e pesquisa
- **Criação/Edição**: Formulário completo via modal
- **Exclusão**: Com confirmação

#### Campos Gerenciados
- **Dados Básicos**: Nome, email, telefone, CNPJ, status
- **Endereço Completo**: Rua, número, complemento, bairro, cidade, estado, CEP
- **Contato Responsável**: Nome, telefone, email
- **Contrato de Manutenção**:
  - Possui contrato (Sim/Não)
  - Serviços (Software/Hardware)
  - Inclui troca de peças
  - **Periodicidade obrigatória** (Semanal, Mensal, Trimestral, Semestral, Anual)
  - **Período do contrato** (1-4 anos ou Indeterminado)
  - **Cálculo automático** da data de fim baseado no período
  - Datas (Início, Fim, Última e Próxima manutenção)
  - Alertas (Dias de antecedência)
  - Valor do contrato
  - Observações
  - **Cálculo Automático**: Próxima manutenção baseada na última + periodicidade

### 5. 🆕 Gestão de Equipamentos

#### Backend
- **Endpoints**: `/api/equipments`, `/api/customer-equipments`
- **Operações**: GET, POST, PUT, DELETE
- **Validações**: Nome, categoria e marca obrigatórios, número de série único

#### Frontend
- **Interface com Abas**:
  - **Catálogo de Equipamentos**: Gestão geral dos tipos de equipamento
  - **Equipamentos dos Clientes**: Equipamentos específicos vinculados
  - **Checklists de Manutenção**: Gestão de procedimentos por equipamento
- **Filtros Inteligentes**: Pesquisa por equipamento e cliente separadamente
- **Sistema de Vinculação**: Associação equipamento-cliente com dados únicos

#### Campos Gerenciados
- **Catálogo de Equipamentos**:
  - Nome, categoria, marca, modelo
  - Descrição e especificações técnicas
  - Garantia padrão (em meses)
  - Status (Ativo/Inativo)
  - Categorias: HVAC, Segurança, TI, Elétrica, Mecânica, Outros

- **Equipamentos do Cliente**:
  - Vinculação cliente-equipamento
  - **Número de série único**
  - **Cálculo automático de garantia** (instalação + meses do equipamento)
  - Data de instalação e vencimento da garantia
  - Localização específica no cliente
  - **Gestão de status** (Ativo, Inativo, Em Manutenção)
  - **Visualização detalhada** via dialog ao clicar na linha
  - **Edição de checklists** vinculados
  - **Remoção de equipamentos** do cliente
  - Observações técnicas

### 6. 🆕 Sistema de Checklists de Manutenção

#### Backend
- **Endpoints**: `/api/maintenance-checklists`
- **Operações**: GET, POST, PUT, DELETE
- **Filtros**: Por categoria de equipamento e modelo
- **Parâmetros**: `equipmentCategory`, `equipmentModel`

#### Frontend
- **Interface Organizada por Categoria**: Cards agrupados por tipo de equipamento
- **Criação Flexível**: Checklists gerais ou específicos por equipamento
- **Vinculação Inteligente**: Seleção de checklists compatíveis
- **Múltiplas Frequências**: Mensal, Trimestral, Semestral, Anual

#### Estrutura dos Checklists
- **Checklist Principal**:
  - Nome do procedimento
  - **Categoria de equipamento** (HVAC, Segurança, TI, etc.)
  - **Modelos aplicáveis** (lista de compatibilidade)
  - Frequência de execução
  - Status (Ativo/Inativo)
  - Data de criação

- **Itens do Checklist**:
  - Descrição da tarefa
  - Categoria (Inspeção, Limpeza, Medição, Teste, Manutenção)
  - Obrigatório (Sim/Não)
  - Ordem de execução
  - ID único por item

#### Sistema de Vinculação
- **Checklists Gerais**: Criados por categoria, reutilizáveis
- **Vinculação por Equipamento**: Seleção de checklists compatíveis
- **Vinculação Cliente-Equipamento**: Escolha de checklists específicos por contrato
- **Compatibilidade Automática**: Filtro por categoria e modelo

#### Fluxo de Trabalho
1. **Criar Checklist Geral**: Por categoria de equipamento
2. **Vincular ao Equipamento**: Selecionar checklists disponíveis
3. **Vincular Cliente-Equipamento**: Escolher checklists para o contrato
4. **Execução**: Checklists disponíveis para técnicos (futuro)

#### Funcionalidades Implementadas
- **Remoção de Equipamentos**: Botão para remover equipamentos dos clientes
- **Seleção Múltipla**: Vários checklists por equipamento/cliente
- **Visualização Detalhada**: Dialog com informações completas ao clicar na linha
- **Gestão de Status**: Controle de status dos equipamentos (Ativo, Inativo, Em Manutenção)
- **Cálculo Automático de Garantia**: Baseado na data de instalação + meses de garantia
- **Interface Intuitiva**: Cards organizados por categoria
- **Compatibilidade Inteligente**: Apenas checklists relevantes são exibidos

#### Funcionalidades Planejadas
- **Upload de Arquivos**: Conversão automática para checklist via IA
- **Integração com Chamados**: Uso dos checklists durante atendimentos
- **Execução Mobile**: Checklists interativos no app do técnico
- **Edição de Checklists**: Interface para modificar checklists existentes

### 7. 🆕 Sistema de Chamados de Serviço

#### Backend
- **Endpoints**: `/api/service-requests`
- **Operações**: GET, POST (planejado: PUT, DELETE)
- **Integração**: Com técnicos, clientes e equipamentos

#### Frontend
- **Interface de Cards**: Visualização organizada por status
- **Filtros por Status**: Todos, Atrasada, Não Agendada, Em Andamento, Agendada, Concluída
- **Ordenação Inteligente**: Por prioridade de status
- **Agendamento com Técnicos**: Seleção de técnicos disponíveis

#### Tipos de Chamados
- **Chamados Automáticos (Preventivos)**:
  - Gerados automaticamente baseados em contratos de manutenção
  - Janela de 30 dias antes da próxima preventiva
  - Prioridade sempre "Baixa"
  - Status inicial: "Não Agendada" ou "Atrasada"

- **Chamados Manuais**:
  - Criados manualmente por administradores
  - Seleção de equipamento do cliente
  - Definição de prioridade (Baixa, Média, Alta, Crítica)
  - Título e descrição personalizáveis

#### Sistema de Status
- **Atrasada** (🔴): Data da preventiva já passou (Ordem: 1)
- **Não Agendada** (🟡): Criada mas sem agendamento (Ordem: 2)
- **Em Andamento** (🔵): Data do agendamento = hoje (Ordem: 3)
- **Agendada** (🟢): Com data futura agendada (Ordem: 4)
- **Concluída** (✅): Serviço finalizado (Ordem: 5)

#### Agendamento com Técnicos
- **Verificação de Disponibilidade**: Técnicos ativos com 8h/dia disponíveis
- **Seleção Inteligente**: Lista apenas técnicos disponíveis na data
- **Validação**: Data e técnico obrigatórios para agendamento
- **Atualização de Status**: Automática após agendamento

#### Funcionalidades Implementadas
- **Geração Automática**: Chamados preventivos baseados em contratos
- **Criação Manual**: Interface para chamados específicos
- **Visualização Detalhada**: Dialog com todas as informações
- **Agendamento**: Com seleção de técnicos e datas
- **Filtros e Ordenação**: Por status com priorização automática
- **Informações Completas**: Cliente, equipamento, série, localização

#### Regras de Negócio
- **Preventivas**: Geradas quando próxima manutenção ≤ 30 dias
- **Status Automático**: "Atrasada" se data preventiva < hoje
- **Técnicos**: Apenas ativos podem ser agendados
- **Priorização**: Ordenação por urgência (Atrasada → Concluída)

#### Funcionalidades Planejadas
- **Execução de Chamados**: Botões "Iniciar" e "Concluir"
- **Integração Mobile**: App para técnicos executarem serviços
- **Controle de Horas**: Cálculo real de disponibilidade por técnico
- **Notificações**: Alertas automáticos para técnicos e clientes
- **Relatórios**: Métricas de performance e SLA

### 8. Sistema de Configurações

#### Funcionalidades
- **Configuração da API**: URL base, uso de dados mockados
- **Teste de APIs**: Verificação automática de todos os endpoints
- **Informações do Sistema**: Versão, ambiente, serviços ativos
- **Gerenciamento de Cache**: Limpeza e recarregamento

#### APIs Testadas
- `/api/health` - Status da API
- `/api/technicians` - Gestão de técnicos
- `/api/skills` - Gestão de habilidades
- `/api/users` - Gestão de usuários
- `/api/customers` - Gestão de clientes
- `/api/equipments` - 🆕 Gestão de equipamentos
- `/api/customer-equipments` - 🆕 Equipamentos dos clientes
- `/api/maintenance-checklists` - 🆕 Checklists de manutenção
- `/api/service-requests` - Chamados de serviço

## Arquitetura Técnica

### Stack Tecnológico
- **Linguagem**: TypeScript (Full Stack)
- **Frontend**: React, Material UI, Vite
- **Backend**: Node.js, Express
- **Gerenciamento de Pacotes**: Yarn (Workspaces)
- **Estrutura**: Monorepo com Lerna

### Estrutura do Projeto
```
tech-manager-ai/
├── packages/
│   ├── web/                # Portal Web Admin (React)
│   ├── mobile/             # App Mobile (React Native) - Com problemas
│   ├── backend/            # APIs e serviços (Express)
│   ├── shared/             # Código compartilhado
│   └── ...outros módulos
├── docs/                   # Documentação
├── scripts/                # Scripts de deployment
├── pendencias.md           # Lista de pendências
└── start-dev.bat           # Script de inicialização
```

### Padrões de Desenvolvimento
- **Clean Architecture**: Separação clara de responsabilidades
- **SOLID Principles**: Código bem estruturado e testável
- **TypeScript**: Tipagem forte em todo o sistema
- **Material UI**: Interface consistente e responsiva
- **Error Handling**: Tratamento robusto de erros

## Interface do Usuário

### Navegação Principal
- **Dashboard** - Visão geral do sistema
- **Chamados** - Gestão de chamados de serviço
- **Técnicos** - Gestão de técnicos
- **Clientes** - Gestão de clientes
- **Equipamentos** - 🆕 Gestão completa de equipamentos e checklists
- **Habilidades** - Gestão de habilidades
- **Documentos** - Gestão de documentos
- **Mapa** - Visualização geográfica
- **Relatórios** - Relatórios e analytics
- **Usuários** - Gestão de usuários
- **Configurações** - Configurações do sistema

### Funcionalidades da Interface
- **Tabelas Responsivas**: Adaptáveis a diferentes tamanhos de tela
- **Filtros e Pesquisa**: Em todas as listagens
- **Modais para Edição**: Interface limpa e organizada
- **Chips de Status**: Indicadores visuais claros
- **Confirmações**: Para ações destrutivas
- **Feedback Visual**: Loading states e mensagens de erro/sucesso

## Dados e Validações

### Validações Implementadas
- **Campos Obrigatórios**: Nome, email, CNPJ conforme necessário
- **Unicidade**: Email e CNPJ únicos por entidade
- **Formatos**: Validação de email, telefone, datas
- **Limites**: Valores mínimos e máximos onde aplicável

### Tratamento de Erros
- **Backend**: Respostas HTTP padronizadas com mensagens claras
- **Frontend**: Exibição de erros contextuais
- **Fallback**: Uso de dados mockados quando API não disponível
- **Logging**: Console logs para debugging

## Controle de Contratos de Manutenção

### Funcionalidades
- **Configuração de Contratos**: Por cliente
- **Tipos de Serviço**: Software, Hardware ou ambos
- **Troca de Peças**: Incluída ou não no contrato
- **Periodicidade**: Flexível (semanal a anual)
- **Controle de Datas**: Início, fim, última e próxima manutenção
- **Sistema de Alertas**: Configurável por cliente
- **Valor do Contrato**: Controle financeiro
- **Cálculo Automático**: Próxima manutenção calculada automaticamente

### Controle de Manutenções Executadas
- **Última Manutenção**: Data da última manutenção executada
- **Cálculo Automático da Próxima**: Baseado na periodicidade configurada
- **Atualização Automática**: Via app mobile do técnico (planejado)
- **Atualização Manual**: Via portal web administrativo
- **Recálculo Dinâmico**: Sempre que dados são alterados

### Periodicidades Suportadas
- **Semanal**: Próxima manutenção em +7 dias
- **Mensal**: Próxima manutenção em +1 mês
- **Trimestral**: Próxima manutenção em +3 meses
- **Semestral**: Próxima manutenção em +6 meses
- **Anual**: Próxima manutenção em +1 ano

### Alertas de Manutenção
- **Data da Próxima Manutenção**: Calculada automaticamente
- **Antecedência do Alerta**: Personalizável (padrão 30 dias)
- **Base para Notificações**: Estrutura preparada para alertas automáticos
- **Integração Futura**: App mobile atualizará automaticamente após conclusão do serviço

### Fluxo de Atualização da Última Manutenção
1. **Via App Mobile** (Planejado):
   - Técnico conclui serviço no app
   - Sistema atualiza automaticamente a data da última manutenção
   - Próxima manutenção é recalculada automaticamente
   - Cliente é notificado sobre a conclusão

2. **Via Portal Web** (Atual):
   - Administrador acessa a gestão de clientes
   - Edita o contrato de manutenção
   - Informa a data da última manutenção executada
   - Sistema recalcula automaticamente a próxima manutenção

## Credenciais de Teste

### Portal Web
- **Email**: admin@techmanager.com
- **Senha**: admin123

### API de Usuários (Demo)
- **Email**: tecnico@techmanager.com
- **Senha**: tecnico123

## Instalação e Execução

### Pré-requisitos
- Node.js 18+
- Yarn

### Comandos
```bash
# Instalar dependências
yarn install

# Iniciar ambiente de desenvolvimento
start-dev.bat

# Ou individualmente:
yarn workspace @tech-manager/backend start
yarn workspace @tech-manager/web start
```

## Próximos Passos

### Prioridade Alta
1. **Resolver problemas do ambiente mobile**
2. **Implementar CRUD de chamados de serviço**
3. **Adicionar autenticação e autorização**
4. **Implementar dashboard com métricas**

### Prioridade Média
1. **Sistema de notificações para contratos**
2. **Portal do cliente**
3. **Integração com banco de dados real**
4. **Testes automatizados**

### Prioridade Baixa
1. **Assistente de IA para agendamento**
2. **Integração com serviços AWS**
3. **App mobile nativo**
4. **Sistema de relatórios avançados**

## Observações Técnicas

### Problemas Conhecidos
- **Ambiente Mobile**: Problemas com Expo CLI e dependências
- **Dados**: Atualmente usando dados mockados
- **Autenticação**: Sistema básico, sem JWT/OAuth

### Melhorias Recomendadas
- **Tipagem**: Interfaces TypeScript mais específicas
- **Validação**: Biblioteca como Zod ou Joi
- **Estado**: Redux Toolkit ou Zustand para estados complexos
- **Testes**: Jest para testes unitários
- **CI/CD**: Pipeline de integração contínua

## 🆕 Atualizações Recentes (Janeiro 2025)

### Funcionalidades Adicionadas
- **✅ Gestão Completa de Equipamentos**:
  - Catálogo geral de equipamentos
  - Vinculação específica com clientes
  - Número de série único por equipamento
  - **Cálculo automático de garantia** baseado na instalação
  - **Gestão de status** (Ativo, Inativo, Em Manutenção)
  - **Visualização detalhada** via dialog interativo
  - **Edição de checklists** por equipamento do cliente
  - **Remoção de equipamentos** dos clientes

- **✅ Sistema de Checklists de Manutenção Avançado**:
  - **Checklists por categoria de equipamento** (reutilizáveis)
  - **Sistema de vinculação flexível** (geral → equipamento → cliente)
  - **Compatibilidade inteligente** por categoria e modelo
  - **Seleção múltipla** de checklists por contrato
  - Estrutura de itens categorizados
  - Múltiplas frequências (mensal a anual)

- **✅ Sistema Completo de Chamados de Serviço**:
  - **Geração automática** de chamados preventivos (30 dias)
  - **Criação manual** de chamados por equipamento
  - **5 status de controle** (Atrasada, Não Agendada, Em Andamento, Agendada, Concluída)
  - **Agendamento inteligente** com técnicos disponíveis
  - **Ordenação por prioridade** e filtros por status
  - **Visualização detalhada** de chamados
  - **Controle de disponibilidade** de técnicos (8h/dia)

- **✅ Melhorias no Cadastro de Clientes**:
  - **Periodicidade obrigatória** quando há contrato
  - **Período do contrato** (1-4 anos ou indeterminado)
  - **Cálculo automático** da data de fim do contrato
  - **Validações aprimoradas** de formulário

- **✅ Melhorias no Controle de Manutenção**:
  - Campo de última manutenção executada
  - Cálculo automático da próxima manutenção
  - Recálculo dinâmico baseado na periodicidade

### Melhorias de Interface
- **Interface com Abas**: Organização melhorada em equipamentos
- **Filtros Inteligentes**: Pesquisa separada por equipamento e cliente
- **Cards por Categoria**: Organização visual por tipo de equipamento
- **Dialogs de Seleção**: Interface intuitiva para vincular checklists
- **Ações Contextuais**: Botões específicos por funcionalidade

### Sistema de Vinculação Hierárquico
1. **Nível 1**: Criar checklists gerais por categoria
2. **Nível 2**: Vincular checklists compatíveis aos equipamentos
3. **Nível 3**: Selecionar checklists específicos por cliente/contrato

### Preparação para Futuras Integrações
- **Upload de Arquivos**: Base para conversão automática via IA
- **Checklists Interativos**: Estrutura para execução no app mobile
- **Rastreabilidade Completa**: Número de série único por equipamento
- **Edição de Checklists**: Botões preparados para modificação

---

**Versão**: 1.4.0 🆕  
**Última Atualização**: Janeiro 2025  
**Desenvolvido por**: Tech Manager AI Team

**Legenda**: 🆕 = Funcionalidade nova ou atualizada