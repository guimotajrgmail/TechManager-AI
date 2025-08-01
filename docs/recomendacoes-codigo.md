# Recomendações de Melhorias para o Código

Este documento contém recomendações para melhorar a qualidade, manutenibilidade e escalabilidade do código do projeto Tech Manager AI.

## Frontend (Web)

### 1. Tipagem Forte

- **Problema**: Uso de `any` em vários lugares, especialmente nos serviços de API.
- **Solução**: Criar interfaces TypeScript para todos os modelos de dados e usá-las consistentemente.

```typescript
// Antes
const handleSave = async (data: any) => {
  await technicianService.create(data);
};

// Depois
interface Technician {
  id?: string;
  name: string;
  email: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE';
  qualifications: string[];
  // ...outros campos
}

const handleSave = async (data: Technician) => {
  await technicianService.create(data);
};
```

### 2. Gerenciamento de Estado

- **Problema**: Uso de useState para gerenciar estado em componentes complexos.
- **Solução**: Considerar o uso de useReducer para estados complexos ou uma biblioteca de gerenciamento de estado como Redux Toolkit ou Zustand.

```typescript
// Usando useReducer para estados complexos
type State = {
  technicians: Technician[];
  loading: boolean;
  error: string | null;
  dataSource: 'api' | 'mock';
};

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: Technician[] }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'DELETE_SUCCESS'; payload: string };

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, technicians: action.payload, error: null, dataSource: 'api' };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload, dataSource: 'mock' };
    case 'DELETE_SUCCESS':
      return {
        ...state,
        technicians: state.technicians.filter(tech => tech.id !== action.payload)
      };
    default:
      return state;
  }
};
```

### 3. Componentes Reutilizáveis

- **Problema**: Duplicação de código em componentes similares.
- **Solução**: Extrair componentes reutilizáveis para uma pasta de componentes compartilhados.

```typescript
// Componente reutilizável para tabelas de dados
interface DataTableProps<T> {
  data: T[];
  columns: Column[];
  loading: boolean;
  onRowClick?: (item: T) => void;
  actions?: (item: T) => React.ReactNode;
}

const DataTable = <T extends { id: string }>({ 
  data, 
  columns, 
  loading, 
  onRowClick, 
  actions 
}: DataTableProps<T>) => {
  // Implementação da tabela
};
```

### 4. Tratamento de Erros

- **Problema**: Tratamento de erros inconsistente.
- **Solução**: Implementar um sistema consistente de tratamento de erros com mensagens amigáveis.

```typescript
// Serviço de tratamento de erros
export const handleApiError = (error: any): string => {
  if (error.response) {
    // Erro da resposta do servidor
    const status = error.response.status;
    const data = error.response.data;
    
    if (status === 400) {
      return data.error || 'Dados inválidos. Verifique os campos e tente novamente.';
    } else if (status === 401) {
      return 'Sessão expirada. Faça login novamente.';
    } else if (status === 403) {
      return 'Você não tem permissão para realizar esta ação.';
    } else if (status === 404) {
      return 'Recurso não encontrado.';
    } else if (status === 500) {
      return 'Erro interno do servidor. Tente novamente mais tarde.';
    }
  }
  
  return 'Ocorreu um erro inesperado. Tente novamente.';
};
```

### 5. Responsividade

- **Problema**: Algumas telas não estão totalmente responsivas para dispositivos móveis.
- **Solução**: Revisar todas as telas e garantir que funcionem bem em dispositivos móveis.

```typescript
// Exemplo de uso de breakpoints do Material UI
<Grid container spacing={2}>
  <Grid item xs={12} sm={6} md={4} lg={3}>
    {/* Conteúdo que se adapta a diferentes tamanhos de tela */}
  </Grid>
</Grid>
```

## Backend

### 1. Estrutura de Arquivos

- **Problema**: Múltiplos arquivos de servidor (local-server.ts, simple-server.ts).
- **Solução**: Unificar em uma estrutura mais organizada com separação clara de responsabilidades.

```
backend/
├── src/
│   ├── config/           # Configurações
│   ├── controllers/      # Controladores
│   ├── middlewares/      # Middlewares
│   ├── models/           # Modelos de dados
│   ├── routes/           # Rotas
│   ├── services/         # Serviços
│   ├── utils/            # Utilitários
│   └── server.ts         # Ponto de entrada
```

### 2. Validação de Dados

- **Problema**: Validação manual e inconsistente.
- **Solução**: Usar uma biblioteca de validação como Joi, Zod ou class-validator.

```typescript
import { z } from 'zod';

const technicianSchema = z.object({
  name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().regex(/^\(\d{2}\) \d{5}-\d{4}$/, 'Telefone inválido'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  qualifications: z.array(z.string()).min(1, 'Selecione pelo menos uma qualificação'),
});

// Middleware de validação
const validateTechnician = (req, res, next) => {
  try {
    technicianSchema.parse(req.body);
    next();
  } catch (error) {
    res.status(400).json({ error: error.errors });
  }
};
```

### 3. Autenticação e Autorização

- **Problema**: Falta de autenticação e autorização.
- **Solução**: Implementar JWT ou integração com Amazon Cognito.

```typescript
import jwt from 'jsonwebtoken';

// Middleware de autenticação
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};

// Middleware de autorização
const authorize = (roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Não autorizado' });
  }
  
  next();
};
```

### 4. Persistência de Dados

- **Problema**: Uso de dados mockados em memória.
- **Solução**: Implementar persistência real com banco de dados.

```typescript
// Exemplo com MongoDB
import mongoose from 'mongoose';

const technicianSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  qualifications: [{ type: String }],
  // ...outros campos
});

const Technician = mongoose.model('Technician', technicianSchema);

// Serviço para técnicos
export const technicianService = {
  getAll: async () => {
    return await Technician.find();
  },
  getById: async (id) => {
    return await Technician.findById(id);
  },
  create: async (data) => {
    const technician = new Technician(data);
    return await technician.save();
  },
  update: async (id, data) => {
    return await Technician.findByIdAndUpdate(id, data, { new: true });
  },
  delete: async (id) => {
    return await Technician.findByIdAndDelete(id);
  },
};
```

### 5. Logging e Monitoramento

- **Problema**: Falta de logging estruturado.
- **Solução**: Implementar um sistema de logging com Winston ou Pino.

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

// Middleware de logging
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration,
    });
  });
  
  next();
});
```

## Geral

### 1. Testes Automatizados

- **Problema**: Falta de testes automatizados.
- **Solução**: Implementar testes unitários, de integração e end-to-end.

```typescript
// Exemplo de teste unitário com Jest
import { validateTechnician } from './validators';

describe('validateTechnician', () => {
  it('should validate a valid technician', () => {
    const technician = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '(11) 98765-4321',
      status: 'ACTIVE',
      qualifications: ['Elétrica'],
    };
    
    expect(validateTechnician(technician)).toBe(true);
  });
  
  it('should reject a technician with invalid email', () => {
    const technician = {
      name: 'John Doe',
      email: 'invalid-email',
      phone: '(11) 98765-4321',
      status: 'ACTIVE',
      qualifications: ['Elétrica'],
    };
    
    expect(() => validateTechnician(technician)).toThrow();
  });
});
```

### 2. Documentação

- **Problema**: Documentação insuficiente.
- **Solução**: Documentar APIs com Swagger/OpenAPI e componentes com Storybook.

```typescript
/**
 * @swagger
 * /api/technicians:
 *   get:
 *     summary: Retorna todos os técnicos
 *     tags: [Technicians]
 *     responses:
 *       200:
 *         description: Lista de técnicos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Technician'
 */
app.get('/api/technicians', technicianController.getAll);
```

### 3. CI/CD

- **Problema**: Falta de pipeline de integração contínua.
- **Solução**: Configurar GitHub Actions ou outro serviço de CI/CD.

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    - name: Use Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    - name: Install dependencies
      run: npm ci
    - name: Run linter
      run: npm run lint
    - name: Run tests
      run: npm test
    - name: Build
      run: npm run build
```

## Conclusão

Implementar estas recomendações ajudará a melhorar significativamente a qualidade, manutenibilidade e escalabilidade do código do projeto Tech Manager AI. Recomenda-se priorizar as melhorias com base no impacto e na facilidade de implementação.