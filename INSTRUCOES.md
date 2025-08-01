# Instruções para Execução do Tech Manager AI

## Requisitos

- Node.js 14+ instalado
- NPM 6+ instalado

## Inicialização Rápida

1. Execute o arquivo `start-dev.bat` na raiz do projeto
2. Selecione a opção desejada:
   - 1: Frontend Web (Portal Administrativo)
   - 2: App Mobile
   - 3: Backend (Local)
   - 4: Todos os componentes (em janelas separadas)

## Credenciais de Demonstração

Para acessar o Portal Web Administrativo:

Administrador (acesso completo):
- Email: admin@techmanager.com
- Senha: admin123

Usuário Padrão (acesso limitado):
- Email: user@techmanager.com
- Senha: user123

Para acessar o App Mobile:
- Email: tecnico@techmanager.com
- Senha: tecnico123

## Execução Manual

Se preferir executar manualmente, siga os passos:

1. Instale as dependências:
   ```
   npm install
   ```

2. Compile o pacote compartilhado:
   ```
   npm run build --workspace=@tech-manager/shared
   ```

3. Inicie o frontend web:
   ```
   npm run start --workspace=@tech-manager/web
   ```

4. Inicie o app mobile (em outro terminal):
   ```
   npm run start --workspace=@tech-manager/mobile
   ```

## Estrutura do Projeto

- `packages/web`: Portal Web Administrativo (React)
- `packages/mobile`: App Mobile para Técnicos (React Native)
- `packages/client-portal`: Portal do Cliente (React)
- `packages/shared`: Código compartilhado
- `packages/backend`: APIs e serviços
- `packages/ai-assistant`: Assistente de IA
- `infrastructure`: Configuração AWS CDK

## Observações

- Este é um ambiente de desenvolvimento local
- Algumas funcionalidades que dependem de serviços AWS não estarão disponíveis localmente
- A autenticação está em modo de demonstração, sem integração real com o Cognito

## Executando o App Mobile

Para executar o aplicativo mobile:

1. Execute o comando para iniciar o app mobile
2. Quando o servidor Expo iniciar, você verá um QR code no terminal
3. Instale o aplicativo "Expo Go" no seu smartphone (disponível na App Store ou Google Play)
4. Escaneie o QR code com o aplicativo Expo Go
5. O aplicativo será carregado no seu smartphone

Alternativamente, você pode executar em um emulador Android ou iOS se tiver configurado em seu ambiente de desenvolvimento.

## Resolvendo Problemas Comuns

### Erro no App Mobile

Se você encontrar o erro "Cannot resolve entry file", siga estes passos:

1. Execute a opção 1 do arquivo `start-dev.bat` para instalar todas as dependências
1. Execute a opção 1 do arquivo `start-dev.bat` para instalar todas as dependências
2. Verifique se o arquivo `index.js` existe na pasta `packages/mobile`
3. Reinicie o servidor Expo

### Tela em Branco no Frontend Web

Se você ver uma tela em branco ao acessar o frontend web:

1. Verifique o console do navegador (F12) para ver se há erros
2. Limpe o cache do navegador e o localStorage (F12 > Application > Local Storage > Clear)
3. Tente fazer login com as credenciais de demonstração:
   - Email: admin@techmanager.com
   - Senha: admin123

### Erro de Importação de Módulos

Se você encontrar erros relacionados à importação de módulos:

1. Verifique se o pacote shared foi compilado corretamente:
   ```
   npm run build --workspace=@tech-manager/shared
   ```
2. Verifique se os arquivos de configuração TypeScript estão corretos
3. Reinicie o servidor de desenvolvimento

### Erro de Dependências

Se você encontrar erros relacionados a dependências:

1. Execute a opção 1 do arquivo `start-dev.bat` para instalar todas as dependências
2. Execute `npm run build --workspace=@tech-manager/shared`
3. Reinicie o servidor de desenvolvimento

### Erro no Backend

Se você encontrar o erro "Cannot find module './local-server.ts'":

1. Execute a opção 1 do arquivo `start-dev.bat` para instalar todas as dependências
2. Verifique se o arquivo `local-server.ts` existe na pasta `packages/backend/src`
3. Reinicie o servidor backend

### Erro no Expo

Se você encontrar o erro "Cannot read properties of undefined (reading 'bodyStream')":

1. Tente usar uma versão mais antiga do Node.js (v16 ou v18)
2. Ou execute o comando `npx expo start --web` para iniciar apenas no modo web