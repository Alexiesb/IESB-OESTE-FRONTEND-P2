# feat: autenticação real integrada ao backend

## Descrição

Evolução do projeto Pomodoro com implementação de autenticação real, integrada entre frontend (React) e backend (Node/Express/Prisma). Anteriormente o login era simulado; agora o fluxo completo — cadastro, login, sessão via JWT, recuperação de senha e proteção de rotas — está funcional e conectado ao banco de dados MySQL.

---

## O que foi alterado

### Backend (`pomodoro-api`)

#### Novos arquivos
- `src/server.ts` — ponto de entrada da aplicação, sobe o Express na porta configurada
- `src/lib/prisma.ts` — singleton do Prisma Client
- `src/lib/crypto.ts` — hash de senha com `scrypt` (Node nativo) + verificação com `timingSafeEqual`
- `src/lib/jwt.ts` — geração e verificação de JWT implementada manualmente com `crypto.createHmac` (sem dependência externa)
- `src/middleware/authenticate.ts` — middleware que valida o Bearer token e injeta `req.user` nas rotas protegidas
- `src/routes/auth.routes.ts` — rotas públicas de autenticação
- `src/routes/settings.routes.ts` — rotas de configurações (protegidas)
- `src/routes/tasks.routes.ts` — rotas de tarefas (protegidas)
- `prisma/schema.prisma` — modelos `User`, `Settings`, `Task` e `PasswordResetToken`
- `package.json` + `tsconfig.json` — configuração do projeto

#### Rotas implementadas

| Método | Rota | Autenticação | Descrição |
|--------|------|:---:|---------|
| `POST` | `/auth/register` | ❌ | Cadastro de novo usuário com hash de senha |
| `POST` | `/auth/login` | ❌ | Login com validação e retorno de JWT |
| `POST` | `/auth/logout` | ❌ | Confirmação de logout (JWT é descartado no cliente) |
| `POST` | `/auth/forgot-password` | ❌ | Gera token de recuperação com expiração de 1h |
| `POST` | `/auth/reset-password` | ❌ | Valida token e redefine senha com novo hash |
| `GET` | `/auth/me` | ✅ | Retorna dados do usuário autenticado pelo token |
| `GET` | `/settings` | ✅ | Retorna configurações do usuário (cria defaults se necessário) |
| `PUT` | `/settings` | ✅ | Atualiza configurações com validação de intervalos |
| `GET` | `/tasks` | ✅ | Lista tarefas do usuário autenticado |
| `POST` | `/tasks` | ✅ | Cria nova tarefa vinculada ao usuário |
| `PATCH` | `/tasks/:id/complete` | ✅ | Marca tarefa como concluída |
| `PATCH` | `/tasks/:id/interrupt` | ✅ | Marca tarefa como interrompida |
| `DELETE` | `/tasks` | ✅ | Remove todo o histórico do usuário |

#### Segurança
- Senhas armazenadas com hash `scrypt` + salt aleatório de 16 bytes; nunca em texto puro
- Comparação de hash via `crypto.timingSafeEqual` (protege contra timing attacks)
- JWT assinado com HMAC-SHA256 e expiração configurável (padrão: 7 dias)
- Segredo JWT via variável de ambiente `JWT_SECRET`
- Resposta genérica no `forgot-password` para não vazar se o e-mail existe no banco
- Tokens de recuperação expiram em 1 hora e são invalidados após uso
- Em laboratório, o token é retornado no JSON da resposta para facilitar testes; em produção, remover o campo `devToken`

---

### Frontend (`frontend`)

#### Novos / alterados arquivos
- `src/contexts/AuthContext/AuthContext.tsx` — contexto global com `useReducer`; persiste sessão no `localStorage`; expõe `login`, `register`, `logout`, `forgotPassword`, `resetPassword`
- `src/pages/Login/index.tsx` — tela única com quatro modos: **login**, **cadastro**, **esqueci minha senha** e **confirmação de envio**
- `src/pages/Login/styles.module.css` — estilos completos da tela de autenticação
- `src/pages/ResetPassword/index.tsx` — tela de redefinição de senha; lê o token da URL automaticamente (`?token=...`)
- `src/pages/Home/index.tsx` — exibe mensagem de boas-vindas com o nome do usuário logado
- `src/components/Menu/index.tsx` — botão de logout no menu principal; tooltip exibe o nome do usuário
- `src/routers/MainRouter/index.tsx` — `PrivateRoute` protege todas as rotas; redireciona para `/` se não autenticado
- `src/App.tsx` — decide entre renderizar `<Login />` ou `<MainRouter />` com base em `isAuthenticated`; exibe loading enquanto restaura sessão
- `src/services/api.ts` — injeta `Authorization: Bearer <token>` em todas as requisições protegidas
- `package.json` + `tsconfig.json` + `vite.config.ts` — configuração do projeto

#### Comportamento de sessão
- Ao fazer login, token e dados do usuário são salvos no `localStorage`
- Ao recarregar a página, o `AuthContext` restaura a sessão sem redirecionar para o login
- Logout limpa o `localStorage` e redireciona para a tela de login
- Tentativa de acessar rotas protegidas diretamente pela URL redireciona para `/`

---

## Como subir e testar

### Variáveis de ambiente

Crie `pomodoro-api/.env` a partir do `.env.example`:

```env
DATABASE_URL="mysql://root:senha@localhost:3306/pomodoro_db"
PORT=3333
JWT_SECRET="string_aleatoria_longa_e_segura"
```

### Iniciar o backend

```bash
cd pomodoro-api
npm install
npx prisma migrate dev --name init
npm run dev
# API disponível em http://localhost:3333
```

### Iniciar o frontend

```bash
cd frontend
npm install
npm run dev
# App disponível em http://localhost:5173
```

---

## Como testar os fluxos principais

### 1. Cadastro
1. Acesse `http://localhost:5173`
2. Clique em **Criar uma conta**
3. Preencha nome, e-mail e senha (mínimo 6 caracteres)
4. Confirme a senha e clique em **Criar conta**
5. Após sucesso, a tela volta automaticamente para o login

### 2. Login
1. Informe o e-mail e senha cadastrados
2. Clique em **Entrar**
3. Após login, a tela inicial exibe **"Bem-vindo(a), [nome]! 👋"**

### 3. Uso do app (rotas protegidas)
- Navegue por Home, Histórico e Configurações normalmente
- Tente acessar `http://localhost:5173/settings/` sem estar logado: será redirecionado para o login

### 4. Recuperação de senha
1. Na tela de login, clique em **Esqueci minha senha**
2. Informe o e-mail cadastrado e clique em **Enviar instruções**
3. O token aparece na tela (ambiente de laboratório) e também no console da API
4. Acesse `http://localhost:5173/reset-password?token=<token>` (ou cole o token manualmente)
5. Informe e confirme a nova senha e clique em **Redefinir senha**
6. Após sucesso, é redirecionado para o login

### 5. Logout
1. Clique no ícone de saída no menu (tooltip mostra o nome do usuário)
2. A sessão é encerrada e o app redireciona para o login
3. Tentar voltar via histórico do browser redireciona novamente para o login

---

## Observações

- O envio de e-mail real não está implementado (ambiente de laboratório). O token de recuperação é retornado no JSON da resposta e impresso no console da API. Para produção, substituir pelo envio via SMTP/SES e remover o campo `devToken` da resposta.
- O JWT é stateless; o logout é feito pelo descarte do token no cliente. A rota `POST /auth/logout` existe para fins de documentação e compatibilidade.
- Cada usuário acessa apenas seus próprios dados: settings e tasks são sempre filtrados pelo `userId` extraído do token.
