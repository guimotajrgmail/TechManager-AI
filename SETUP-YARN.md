# Configuração do Yarn

Este projeto usa Yarn como package manager. Siga as instruções abaixo para configurar o ambiente.

## Instalação do Yarn

### Windows

1. **Via npm (recomendado)**:
   ```cmd
   npm install -g yarn
   ```

2. **Via Chocolatey**:
   ```cmd
   choco install yarn
   ```

3. **Via Scoop**:
   ```cmd
   scoop install yarn
   ```

### Verificar Instalação

```cmd
yarn --version
```

## Configuração do Projeto

1. **Instalar dependências**:
   ```cmd
   yarn install
   ```

2. **Verificar workspaces**:
   ```cmd
   yarn workspaces info
   ```

## Comandos Úteis

### Gerais
- `yarn install` - Instalar todas as dependências
- `yarn add <package>` - Adicionar dependência na raiz
- `yarn remove <package>` - Remover dependência

### Workspaces
- `yarn workspace @tech-manager/web add <package>` - Adicionar dependência a um workspace específico
- `yarn workspace @tech-manager/web start` - Executar script em um workspace
- `yarn workspaces run build` - Executar script em todos os workspaces

### Desenvolvimento
- `yarn workspace @tech-manager/web start` - Iniciar frontend web
- `yarn workspace @tech-manager/backend start` - Iniciar backend
- `yarn workspace @tech-manager/mobile start` - Iniciar app mobile

## Vantagens do Yarn para este Projeto

1. **Workspaces**: Melhor suporte para monorepos
2. **Performance**: Instalação mais rápida de dependências
3. **Determinismo**: Lock file mais confiável
4. **Compatibilidade**: Melhor integração com Lerna

## Troubleshooting

### Cache
Se houver problemas com dependências:
```cmd
yarn cache clean
yarn install
```

### Workspaces
Para recriar os links dos workspaces:
```cmd
yarn install --force
```