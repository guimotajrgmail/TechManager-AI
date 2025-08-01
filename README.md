# Tech Manager AI

Sistema completo para gestão de atendimento técnico com inteligência artificial.

## Visão Geral

O Tech Manager AI é um sistema SaaS completo para gestão de atendimento técnico, composto por 4 módulos principais:

1. **Portal Web Administrativo (React)** - ✅ Em desenvolvimento
2. **App Mobile para Técnicos (React Native)** - ⚠️ Pendente
3. **Portal do Cliente (React)** - 🔄 Planejado
4. **Assistente de IA para Agendamento Automático** - 🔄 Planejado

## Estado Atual do Projeto

### Funcionalidades Implementadas
- ✅ CRUD completo de técnicos (backend e frontend)
- ✅ CRUD completo de habilidades (backend e frontend)
- ✅ Interface administrativa básica
- ✅ Estrutura de backend com dados mockados

### Em Desenvolvimento
- 🔄 CRUD de chamados de serviço
- 🔄 Dashboard com métricas
- 🔄 Autenticação e autorização

### Pendências
- ⚠️ Problemas com o ambiente mobile (ver `pendencias.md`)
- ⚠️ Integração com serviços de IA
- ⚠️ Portal do cliente

## Arquitetura

O sistema foi desenvolvido utilizando uma arquitetura moderna e escalável:

- **Frontend**: React, Material UI
- **Backend**: Node.js, Express, TypeScript
- **Banco de Dados**: Atualmente usando dados mockados, planejado DynamoDB/PostgreSQL
- **Infraestrutura**: Preparado para AWS CDK, Serverless
- **IA**: Planejado integração com Amazon Bedrock, Lex, Rekognition, Textract, Comprehend

## Estrutura do Projeto

O projeto está organizado como um monorepo:

```
tech-manager-ai/
├── packages/
│   ├── web/                # Portal Web Admin (React)
│   ├── mobile/             # App Mobile Técnicos (React Native) - Com problemas
│   ├── client-portal/      # Portal Cliente (Planejado)
│   ├── shared/             # Código compartilhado
│   ├── backend/            # APIs e serviços (Express)
│   ├── ai-assistant/       # Assistente de IA (Planejado)
│   ├── analytics/          # Serviços de analytics (Planejado)
│   └── notification-service/ # Notificações (Planejado)
├── infrastructure/         # AWS CDK (Planejado)
├── workflows/              # Step Functions (Planejado)
├── ai-models/              # Modelos de IA (Planejado)
├── docs/                   # Documentação
├── scripts/                # Scripts de deployment
└── pendencias.md           # Lista de pendências e problemas conhecidos
```

## Funcionalidades Implementadas

### Portal Web Administrativo

- **Gestão de Técnicos**:
  - Listagem com filtros
  - Criação, edição e exclusão
  - Visualização detalhada
  - Gestão de documentos e qualificações

- **Gestão de Habilidades**:
  - Listagem com filtros
  - Criação, edição e exclusão
  - Categorização e certificações necessárias

- **Interface Administrativa**:
  - Menu de navegação
  - Dashboard básico
  - Configurações do sistema

## Instalação e Execução

### Pré-requisitos

- Node.js 18+
- Yarn

### Instalação

1. Clone o repositório:
   ```
   git clone https://github.com/seu-usuario/tech-manager-ai.git
   cd tech-manager-ai
   ```

2. Instale as dependências:
   ```
   yarn install
   ```

3. Inicie os serviços usando o script de desenvolvimento:
   ```
   start-dev.bat
   ```
   Escolha a opção 2 (Iniciar componentes) e depois a opção desejada.

### Executando Componentes Individualmente

#### Portal Web Admin:
```
yarn workspace @tech-manager/web start
```

#### Backend:
```
yarn workspace @tech-manager/backend start
```

## Próximos Passos

Consulte o arquivo `pendencias.md` para uma lista detalhada de pendências e próximos passos.

1. **Prioridade Alta**:
   - Completar a implementação do CRUD para chamados de serviço
   - Implementar autenticação e autorização
   - Melhorar a responsividade do frontend web para dispositivos móveis

2. **Prioridade Média**:
   - Implementar dashboard com métricas
   - Adicionar testes unitários
   - Integrar com banco de dados real

3. **Prioridade Baixa**:
   - Resolver os problemas do ambiente mobile
   - Implementar o portal do cliente
   - Integrar com serviços de IA

## Credenciais de Teste

- **Portal Web Admin**:
  - Email: admin@techmanager.com
  - Senha: admin123

## Contribuição

Para contribuir com o projeto, consulte as pendências no arquivo `pendencias.md` e siga as práticas de código já estabelecidas.

## Licença

Este projeto está licenciado sob a licença MIT - veja o arquivo LICENSE para detalhes.