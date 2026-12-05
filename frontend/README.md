# Vitrine Digital - Frontend (SPA)

Interface web da **Vitrine Digital de Projetos Acadêmicos** da Faculdade Senac Joinville.
Uma _Single Page Application_ responsiva, com modo claro/escuro, animações suaves, uma cena 3D leve
e uma área administrativa completa, que consome a API REST do projeto [`backend/`](../backend/README.md).

---

## Sumário

1. [Tecnologias](#tecnologias)
2. [Pré-requisitos](#pré-requisitos)
3. [Como rodar o projeto](#como-rodar-o-projeto)
4. [Variáveis de ambiente](#variáveis-de-ambiente)
5. [Scripts disponíveis](#scripts-disponíveis)
6. [Estrutura de pastas](#estrutura-de-pastas)
7. [Páginas e rotas](#páginas-e-rotas)
8. [Componentes reutilizáveis](#componentes-reutilizáveis)
9. [Tema, animações e 3D](#tema-animações-e-3d)
10. [Acessibilidade e desempenho](#acessibilidade-e-desempenho)
11. [Testes automatizados](#testes-automatizados)
12. [Build para produção](#build-para-produção)
13. [Solução de problemas](#solução-de-problemas)

---

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| **React 19** + **TypeScript** | Biblioteca de interface e tipagem estática |
| **Vite 8** | Servidor de desenvolvimento e build |
| **React Router 7** | Rotas, rotas protegidas e filtros sincronizados com a URL |
| **Tailwind CSS 4** | Estilização com tokens de design (paleta Senac) |
| **Framer Motion** | Animações e transições de página |
| **Three.js** + **@react-three/fiber** + **drei** | Estante 3D interativa na página inicial; pilha de livros no 404 |
| **Axios** | Cliente HTTP da API REST (com interceptor JWT) |
| **lucide-react** | Ícones |
| **sonner** | Notificações (toasts) |
| **qrcode.react** | QR Code de cada trabalho |
| **Vitest** + **Testing Library** + **MSW** | Testes de componentes, hooks e páginas |
| **Playwright** | Testes ponta a ponta (E2E) |
| **oxlint** | Lint do código |

---

## Pré-requisitos

- **Node.js 20 ou superior** - `node -v`
- **Backend rodando** em `http://localhost:3333` (veja [backend/README.md](../backend/README.md))

---

## Como rodar o projeto

```bash
# 1. Entre na pasta do frontend
cd frontend

# 2. Instale as dependências
npm install

# 3. Crie o arquivo de ambiente (o .env já vem preenchido; se não existir, copie o exemplo)
cp .env.example .env

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse **http://localhost:5173**.

> Em outro terminal, o backend precisa estar no ar (`cd backend && npm run dev`).

Para entrar na **Área restrita** (`/admin`), use os usuários de demonstração criados pelos seeders:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@senac.br` | `Admin@123` |
| Editor | `editor@senac.br` | `Editor@123` |

---

## Variáveis de ambiente

| Arquivo | Versionado? | Finalidade |
| --- | --- | --- |
| `.env.example` | Sim | Modelo com todas as variáveis |
| `.env` | Não (gitignore) | Configuração real usada pelo Vite |

| Variável | Exemplo | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3333/api/v1` | URL base da API REST (deve terminar em `/api/v1`) |
| `VITE_APP_NAME` | `Vitrine Digital` | Nome exibido no cabeçalho, rodapé e títulos |
| `VITE_INSTITUICAO` | `Faculdade Senac Joinville` | Instituição responsável |
| `VITE_CONTATO_EMAIL` | `mostra@sc.senac.br` | E-mail exibido na página de contato |
| `VITE_CONTATO_TELEFONE` | `(47) 3433-0000` | Telefone de contato |
| `VITE_CONTATO_ENDERECO` | `Rua Visconde de Taunay, 427…` | Endereço de contato |

> Somente variáveis com prefixo `VITE_` ficam disponíveis no navegador. **Nunca** coloque segredos aqui.

---

## Scripts disponíveis

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com recarregamento instantâneo (porta 5173) |
| `npm run build` | Verifica os tipos (`tsc`) e gera o build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Analisa o código com o oxlint |
| `npm test` | Executa os testes de componentes, hooks e páginas (Vitest) |
| `npm run test:watch` | Testes em modo observação |
| `npm run test:coverage` | Testes com relatório de cobertura (`coverage/`) |
| `npm run test:e2e` | Testes ponta a ponta com Playwright |
| `npm run test:e2e:ui` | Playwright em modo interativo |

---

## Estrutura de pastas

```
frontend/
├── .env / .env.example          # Variáveis de ambiente
├── index.html                   # HTML base (fontes, tema inicial sem "piscar")
├── vite.config.ts               # Vite + Tailwind + alias "@/"
├── vitest.config.ts             # Configuração dos testes unitários
├── playwright.config.ts         # Configuração dos testes E2E
├── e2e/                         # Testes ponta a ponta (visitante, admin, tema, mobile)
├── public/                      # Arquivos estáticos (marca, favicon e vídeo do login)
└── src/
    ├── main.tsx / App.tsx       # Ponto de entrada e providers globais
    ├── config.ts                # Leitura das variáveis VITE_*
    ├── routes/                  # Definição das rotas (páginas carregadas sob demanda)
    ├── pages/
    │   ├── public/              # Home, Vitrine, Detalhe, Sobre, Edições, Contato, Favoritos, 404
    │   └── admin/               # Login, Painel, Trabalhos, Cadastros, Usuários, Mensagens, Perfil
    ├── components/
    │   ├── ui/                  # Biblioteca de componentes genéricos (Button, Modal, Input…)
    │   ├── layout/              # Navbar, Footer, PageHeader, Breadcrumbs, transições…
    │   ├── trabalho/            # Card, grade, galeria, vídeo, PDF, compartilhar, QR Code…
    │   ├── vitrine/             # Filtros, seletor de autores, busca ao vivo e painéis de números
    │   ├── area/                # Card de área do conhecimento
    │   ├── admin/               # DataTable, CrudPage, layout do painel, gráficos…
    │   ├── auth/                # ProtectedRoute
    │   └── three/               # Cena 3D (Three.js) carregada sob demanda
    ├── contexts/                # ThemeContext, AuthContext, FavoritesContext
    ├── hooks/                   # useAsync, useForm, useDebounce, useFiltrosUrl, useLocalStorage…
    ├── services/                # api.ts (axios + JWT), publicService, authService, adminService
    ├── types/                   # Tipos TypeScript das respostas da API
    ├── utils/                   # Formatação de datas, números, textos e vídeos
    ├── styles/global.css        # Tailwind, tokens de cor (claro/escuro) e classes base
    └── test/                    # Setup dos testes, fixtures e servidor MSW
```

Os testes unitários ficam ao lado do código que testam (`*.spec.ts(x)`).

---

## Páginas e rotas

### Públicas

| Rota | Página | Requisitos |
| --- | --- | --- |
| `/` | Página inicial: evento, estatísticas, áreas, destaques, objetivos | RF01-RF07 |
| `/vitrine` | Vitrine com abas de área, seletor de edição, busca, filtros avançados e paginação | RF08-RF18, RF45-RF47 |
| `/trabalhos/:slug` | Detalhes: autores, orientadores, resumo, palavras-chave, galeria, vídeo, PDF, links, QR Code | RF19-RF30 |
| `/edicoes` | Edições atual e anteriores (linha do tempo) | RF45-RF47 |
| `/sobre` | Sobre a mostra, etapas, perfis e perguntas frequentes | RF02 |
| `/contato` | Formulário de contato com consentimento LGPD | RNF07, RNF16 |
| `/favoritos` | Trabalhos favoritados (salvos no navegador) | Recurso adicional |

Os filtros da vitrine ficam na URL (ex.: `/vitrine?area=tecnologia-da-informacao&q=ia`),
o que permite compartilhar uma pesquisa ou voltar a ela pelo histórico do navegador.

### Administrativas ( protegidas por JWT - RF31)

| Rota | Página | Perfil |
| --- | --- | --- |
| `/admin/login` | Login | - |
| `/admin` | Painel com indicadores e gráficos (RF41) | Admin e editor |
| `/admin/trabalhos` | Lista com filtros, troca de situação, destaque e exclusão (RF32-RF35) | Admin e editor (excluir: admin) |
| `/admin/trabalhos/novo`, `/:id/editar` | Formulário completo + upload de imagens e PDFs (RF39, RF40) | Admin e editor |
| `/admin/autores`, `/orientadores`, `/palavras-chave` | Cadastros de apoio (RF38) | Admin e editor |
| `/admin/areas`, `/edicoes`, `/instituicoes`, `/cursos` | Cadastros institucionais (RF36, RF37, RF42, RF43) | Admin |
| `/admin/usuarios`, `/mensagens` | Usuários e mensagens de contato | Admin |
| `/admin/perfil` | Dados do usuário e troca de senha | Admin e editor |

---

## Componentes reutilizáveis

A interface é montada a partir de blocos genéricos, reaproveitados em todas as telas.

**`components/ui`** - biblioteca base (importável por `@/components/ui`):

| Componente | Descrição |
| --- | --- |
| `Button` | Variantes (primária, laranja, contorno, fantasma, perigo), tamanhos e estado de carregamento |
| `Input`, `Textarea`, `Select` | Campos com rótulo, erro e ajuda acessíveis (`aria-invalid`, `aria-describedby`) |
| `SearchInput` | Busca com ícone e botão de limpar |
| `MultiSelect` | Seleção múltipla pesquisável com limite e ordenação (ex.: até 5 autores) |
| `TagInput` | Etiquetas (palavras-chave) com sugestões |
| `FileDropzone` | Upload com arrastar e soltar, validação e barra de progresso |
| `Switch`, `RadioCards`, `ChipTabs` | Controles de seleção animados |
| `Modal`, `ConfirmDialog` | Diálogos acessíveis (ESC, foco preso, clique fora) |
| `Badge`, `Avatar`, `StatCard`, `AnimatedCounter` | Exibição de dados |
| `Skeleton`, `CardSkeleton`, `Spinner`, `EmptyState` | Estados de carregamento e vazio |
| `Pagination`, `Accordion`, `Timeline`, `ContentSection`, `Reveal` | Navegação e organização de conteúdo |

**Componentes de domínio**: `TrabalhoCard` (com efeito 3D ao passar o mouse), `TrabalhoGrid`, `Gallery` + `Lightbox`,
`VideoEmbed` (carrega o iframe só ao clicar), `DocumentList` (visualizar/baixar PDF), `ShareButtons`, `QrCodeCard`,
`FavoriteButton`, `AreaCard`, `EdicaoSelector`, `FiltrosAtivos`.

**Painel administrativo**:

- `CrudPage<T>` - página CRUD **genérica e configurável**: recebe colunas e campos e entrega busca, paginação,
  tabela, formulário em modal com validação, exclusão com confirmação e controle de permissão. As telas de áreas,
  edições, instituições, cursos, autores, orientadores, palavras-chave e usuários são apenas configurações dela.
- `DataTable<T>`, `RowActions`, `FormSection`, `AdminPageHeader`, `StatusBadge`, `BarChart`, `ArquivosManager`.

**Hooks**: `useAsync` (requisições com carregamento/erro e proteção contra respostas fora de ordem),
`useForm` + `validar` (formulários e validadores), `useFiltrosUrl` (filtros na URL), `useDebounce`,
`useLocalStorage`, `useDocumentTitle`.

---

## Sessão e atalhos de teclado

A sessão termina após 15 minutos sem uso (`SESSION_IDLE_MINUTES` no backend). Um minuto antes aparece um aviso com a opção de continuar.

Depois do login, o painel aceita os atalhos abaixo (cada botão mostra o seu ao lado, e `Ctrl+/` abre a lista completa):

| Atalho | Ação |
| --- | --- |
| `Ctrl+1` a `6` | Painel, trabalhos, autores, orientadores, palavras-chave, meu perfil |
| `Ctrl+7`, `8`, `9`, `0`, `U`, `M` | Áreas, edições, instituições, cursos, usuários, mensagens (administrador) |
| `Ctrl+B` | Recolher ou abrir o menu lateral (gaveta em telas menores) |
| `Ctrl+I` | Novo trabalho |
| `Ctrl+K` | Ir para o campo de pesquisa |
| `Ctrl+L` | Alternar tema |
| `Ctrl+Q` | Sair |
| Setas, `Home`, `End` | Percorrer o menu lateral |

`Ctrl+N`, `T` e `W` são reservados pelo navegador, por isso não são usados.

## Tema, animações e 3D

- **Modo claro/escuro**: alternado pelo botão sol/lua com uma transição circular (View Transitions API),
  salvo no `localStorage` e, na primeira visita, definido pela preferência do sistema. Um script no
  `index.html` aplica o tema antes do carregamento para evitar o "flash" de tema claro.
- **Identidade visual** (RNF02): azul Senac `#004A8D` como cor de ação, laranja `#F7941D` para destaques, fonte do sistema nos aparelhos Apple e **Inter** nos demais, cantos amplos e barras de vidro fosco.
- **Navegação**: barra flutuante no topo; no celular e no tablet, barra de abas na parte de baixo com botão de busca. A busca rápida (`Ctrl+K`) mostra resultados enquanto se digita.
- **Cartões de números**: na página inicial levam à vitrine ou abrem a lista de autores e instituições.
- **Filtros**: pesquisam durante a digitação, aceitam vários autores e têm o botão "Limpar filtros".
- **Animações** com Framer Motion: transições entre páginas, entrada escalonada dos cards, indicadores que
  deslizam no menu e nas abas, contadores animados e microinterações em botões e cards.
- **Estante 3D** (Three.js): na página inicial, uma estante com livros nas cores das áreas que o visitante pode arrastar para reorganizar (ou ordenar por área, por altura ou embaralhar); tocar em um livro mostra o atalho para a respectiva área; no 404, uma pilha de livros flutuando. É carregada sob demanda
  (um chunk separado), renderiza só quando está visível, tem resolução limitada e é substituída por um
  fallback estático sem WebGL ou com `prefers-reduced-motion`.

---

## Acessibilidade e desempenho

- Navegação por teclado, foco visível e atalho "Pular para o conteúdo" (RNF11).
- Texto alternativo em todas as imagens; diálogos com `role="dialog"` e foco preso.
- Respeita `prefers-reduced-motion` (animações reduzidas e 3D desativado).
- Cada página é um chunk carregado sob demanda (code splitting); imagens com `loading="lazy"`
  e miniaturas WebP geradas pelo backend (RNF09, RNF10).
- Layout responsivo para celular, tablet e computador (RNF01 / CA12).

---

## Testes automatizados

### Testes de componentes, hooks e páginas (Vitest)

```bash
npm test                 # ≈ 100 testes
npm run test:coverage    # com relatório de cobertura
```

A API é simulada com **MSW** (`src/test/server.ts`), então esses testes **não precisam do backend**.

| Arquivo | O que valida |
| --- | --- |
| `contexts/*.spec.tsx` | Tema (persistência, classe `.dark`), favoritos, sessão/login/logout/expiração |
| `components/ui/ui.spec.tsx` | Button, Input, Pagination, MultiSelect (limite), TagInput, Modal, ChipTabs, Switch |
| `components/trabalho/trabalho.spec.tsx` | Card, grade, galeria/lightbox, vídeo, PDF, favoritar |
| `components/auth/ProtectedRoute.spec.tsx` | Redirecionamento sem login e bloqueio por perfil |
| `components/layout/Navbar.spec.tsx` | Menu, página ativa, contador de favoritos, menu mobile |
| `hooks/hooks.spec.tsx` | useForm/validadores, useAsync, useDebounce, useLocalStorage |
| `pages/public/*.spec.tsx` | Home, Vitrine (abas, busca, filtros, vazio), Detalhe, Contato, Edições, Favoritos, Sobre |
| `pages/admin/admin.spec.tsx` | Login, painel, trabalhos (PATCH otimista, exclusão), formulário, CrudPage, mensagens, perfil |

### Testes ponta a ponta (Playwright)

```bash
npx playwright install chromium   # apenas na primeira vez
npm run test:e2e
```

O Playwright sobe automaticamente o **backend em modo de teste** (porta 3334, banco `vitrine_digital_test`,
recriado antes da execução) e o **frontend** (porta 5174). Basta o MariaDB estar rodando.

| Arquivo | Fluxo |
| --- | --- |
| `e2e/visitante.spec.ts` | Home, vitrine, filtro por área, pesquisa, detalhes, galeria, favoritos; contato; edições |
| `e2e/admin.spec.ts` | Bloqueio sem login (CA07), login inválido, cadastrar, upload, publicar, vitrine, arquivar, excluir (CA08-CA10), nova edição (CA11), permissões do editor, logout |
| `e2e/tema.spec.ts` | Modo escuro persistido após recarregar |
| `e2e/mobile.spec.ts` | Smartphone: sem rolagem horizontal, menu mobile, cards em uma coluna (CA12) |

---

## Build para produção

```bash
npm run build      # gera dist/
npm run preview    # testa o build localmente
```

A pasta `dist/` pode ser publicada em qualquer servidor de arquivos estáticos (Apache, Nginx etc.).
Como é uma SPA, configure o servidor para redirecionar rotas desconhecidas para `index.html`
(no Apache: `FallbackResource /index.html`). Em produção, ajuste `VITE_API_URL` para o endereço HTTPS da API (RNF06).

---

## Solução de problemas

| Sintoma | Solução |
| --- | --- |
| "Não foi possível conectar ao servidor" | Verifique se o backend está rodando e se `VITE_API_URL` está correto |
| Erro de CORS no console | Adicione a URL do frontend em `CORS_ORIGIN` no `.env` do backend |
| Alterei o `.env` e nada mudou | Reinicie o `npm run dev` (o Vite lê o `.env` só ao iniciar) |
| Cena 3D não aparece | O navegador não tem WebGL ou o sistema pede menos movimento: o fallback estático é exibido |
| `test:e2e` falha ao iniciar | Confira se o MariaDB está ligado e se as portas 3334/5174 estão livres |
| "Found another Vite dev process" | O comando E2E já usa `--bypass-lock`; para outros casos, feche o outro `npm run dev` |

## Mídia de terceiros

O vídeo do login (`public/midia/alunos.mp4`) é o clipe [Students in a cafeteria discussing an assignment](https://mixkit.co/free-stock-video/students-in-a-cafeteria-discussing-an-assignment-4794/), do Mixkit, sob a licença Stock Video Free License, que permite uso gratuito sem obrigação de crédito. Para trocar o vídeo, substitua `alunos.mp4` e a imagem de capa `alunos.jpg`.
