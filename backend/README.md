# Vitrine Digital - Backend (API REST)

API RESTful da **Vitrine Digital de Projetos Acadêmicos** da Faculdade Senac Joinville.
Ela fornece os dados públicos da vitrine (trabalhos, áreas, edições) e a área administrativa
protegida por JWT, onde administradores e editores gerenciam todo o conteúdo.

---

## Sumário

1. [Tecnologias](#tecnologias)
2. [Pré-requisitos](#pré-requisitos)
3. [Como rodar o projeto](#como-rodar-o-projeto)
4. [Variáveis de ambiente](#variáveis-de-ambiente)
5. [Scripts disponíveis](#scripts-disponíveis)
6. [Estrutura de pastas (MVC)](#estrutura-de-pastas-mvc)
7. [Banco de dados](#banco-de-dados)
8. [Padrão REST da API](#padrão-rest-da-api)
9. [Endpoints](#endpoints)
10. [Regras de negócio implementadas](#regras-de-negócio-implementadas)
11. [Segurança](#segurança)
12. [Testes automatizados](#testes-automatizados)
13. [Backup e restauração](#backup-e-restauração)
14. [Solução de problemas](#solução-de-problemas)

---

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| **Node.js 20+** (ES Modules, `"type": "module"`) | Ambiente de execução |
| **Express 5** | Servidor HTTP e roteamento |
| **Sequelize 6** + **sequelize-cli** | ORM, migrations e seeders |
| **MariaDB 10.4+** (compatível com MySQL) | Banco de dados relacional |
| **jsonwebtoken** | Autenticação via JWT |
| **bcryptjs** | Hash seguro de senhas |
| **express-validator** | Validação dos dados de entrada |
| **multer** + **sharp** | Upload de arquivos e otimização de imagens (WebP) |
| **helmet**, **cors**, **express-rate-limit**, **compression** | Segurança e desempenho |
| **Vitest** + **Supertest** | Testes unitários e de integração |

---

## Pré-requisitos

- **Node.js 20 ou superior** (testado com Node 24) - `node -v`
- **MariaDB ou MySQL** em execução
  - No Windows, o jeito mais simples é o **XAMPP**: abra o *XAMPP Control Panel* e inicie o módulo **MySQL**.
  - O usuário padrão do XAMPP é `root` **sem senha** (já configurado no `.env`).

---

## Como rodar o projeto

```bash
# 1. Entre na pasta do backend
cd backend

# 2. Instale as dependências
npm install

# 3. Crie o arquivo de ambiente (o .env já vem preenchido para o XAMPP;
# se ele não existir, copie o exemplo e ajuste)
cp .env.example .env

# 4. Crie o banco, rode as migrations e os seeders
npm run db:setup

# 5. Inicie a API em modo desenvolvimento (reinicia ao salvar arquivos)
npm run dev
```

A API ficará disponível em **http://localhost:3333/api/v1** - teste com:

```bash
curl http://localhost:3333/api/v1/health
```

### Usuários de demonstração (criados pelos seeders)

| Perfil | E-mail | Senha | Permissões |
| --- | --- | --- | --- |
| Administrador | `admin@senac.br` | `Admin@123` | Tudo: usuários, categorias, edições, instituições, trabalhos e mensagens |
| Editor | `editor@senac.br` | `Editor@123` | Cadastrar, editar e publicar trabalhos; cadastrar autores, orientadores e palavras-chave |
| Inativo | `inativo@senac.br` | `Inativo@123` | Nenhuma (usado para testar o bloqueio de usuários inativos) |

>  Troque essas senhas e o `JWT_SECRET` antes de publicar em produção.

---

## Variáveis de ambiente

O projeto possui três arquivos de ambiente:

| Arquivo | Versionado? | Finalidade |
| --- | --- | --- |
| `.env.example` | Sim | Modelo com todas as variáveis documentadas |
| `.env` | Não (gitignore) | Configuração real usada em desenvolvimento/produção |
| `.env.test.example` / `.env.test` | /  | Configuração do banco **separado** usado pelos testes |

| Variável | Exemplo | Descrição |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `production` ou `test` |
| `PORT` | `3333` | Porta HTTP da API |
| `APP_URL` | `http://localhost:3333` | URL pública da API (monta os links dos arquivos enviados) |
| `CORS_ORIGIN` | `http://localhost:5173` | Origens do frontend autorizadas (separadas por vírgula) |
| `DB_HOST` / `DB_PORT` | `127.0.0.1` / `3306` | Endereço do MariaDB/MySQL |
| `DB_NAME` | `vitrine_digital` | Nome do banco (criado pelo `npm run db:create`) |
| `DB_USER` / `DB_PASS` | `root` / *(vazio)* | Credenciais do banco |
| `DB_LOGGING` | `false` | Exibe o SQL gerado no console |
| `JWT_SECRET` | *(chave longa)* | Chave de assinatura dos tokens - **mantenha em segredo** |
| `JWT_EXPIRES_IN` | `1d` | Validade do token |
| `UPLOAD_DIR` | `uploads` | Pasta onde ficam imagens e PDFs enviados |
| `UPLOAD_MAX_SIZE_MB` | `10` | Tamanho máximo por arquivo |
| `MYSQLDUMP_PATH` / `MYSQL_PATH` | `C:/xampp/mysql/bin/mysqldump.exe` | Executáveis usados no backup/restauração |
| `BACKUP_DIR` / `BACKUP_KEEP` | `backups` / `10` | Pasta dos backups e quantidade mantida |

---

## Scripts disponíveis

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia a API com recarregamento automático (`node --watch`) |
| `npm start` | Inicia a API em modo normal (produção) |
| `npm run db:create` / `db:drop` | Cria / remove o banco configurado no `.env` |
| `npm run db:migrate` | Executa as migrations pendentes |
| `npm run db:migrate:undo` | Desfaz todas as migrations |
| `npm run db:seed` / `db:seed:undo` | Executa / desfaz todos os seeders |
| `npm run db:setup` | `db:create` + `db:migrate` + `db:seed` |
| `npm run db:reset` | Apaga o banco e executa o `db:setup` novamente |
| `npm run db:backup` | Gera um backup `.sql` em `backups/` |
| `npm run db:restore -- <arquivo>` | Restaura um backup (sem argumento, usa o mais recente) |
| `npm test` | Recria o banco de testes e executa toda a suíte |
| `npm run test:watch` | Testes em modo observação |
| `npm run test:coverage` | Testes com relatório de cobertura (`coverage/`) |
| `npm run db:test:setup` | Prepara manualmente o banco de testes |

> O dialeto `mariadb` do sequelize-cli não suporta `db:create`, por isso o projeto usa o utilitário `scripts/db.js`.

---

## Estrutura de pastas (MVC)

```
backend/
├── .env / .env.example              # Variáveis de ambiente
├── .env.test / .env.test.example    # Variáveis do ambiente de testes
├── .sequelizerc                     # Caminhos usados pelo sequelize-cli
├── vitest.config.js                 # Configuração dos testes
├── scripts/
│   ├── db.js                        # Cria/remove o banco
│   ├── backup.js                    # Backup com mysqldump (com rotação)
│   └── restore.js                   # Restauração de backup
├── src/
│   ├── server.js                    # Ponto de entrada: conecta no banco e sobe o servidor
│   ├── app.js                       # Configuração do Express (middlewares, rotas, erros)
│   ├── config/
│   │   ├── env.js                   # Lê e valida o .env
│   │   ├── database.js              # Configuração do Sequelize (app + CLI)
│   │   ├── sequelize.js             # Instância única do Sequelize
│   │   └── upload.js                # Multer: tipos e limites de arquivos
│   ├── models/                      # (M) Models Sequelize e associações
│   ├── controllers/                 # (C) Recebem a requisição e devolvem a resposta
│   │   └── crudFactory.js           # Gera controllers CRUD padronizados
│   ├── services/                    # Regras de negócio e consultas complexas
│   ├── routes/                      # Definição dos endpoints REST
│   ├── middlewares/                 # auth (JWT/papéis), validate, errorHandler, notFound
│   ├── validators/                  # Regras do express-validator por recurso
│   ├── utils/                       # AppError, http (respostas), jwt, slugify, paginação
│   └── database/
│       ├── migrations/              # 16 migrations (uma por tabela)
│       ├── seeders/                 # 11 seeders cobrindo todas as tabelas
│       └── seed-data/               # Dados de demonstração e geradores de imagens/PDF
├── tests/
│   ├── globalSetup.js               # Recria o banco de testes antes da suíte
│   ├── setup.js / helpers.js        # Utilitários (tokens, supertest)
│   ├── unit/                        # Testes unitários
│   └── integration/                 # Testes de integração (HTTP + banco)
├── uploads/                         # Arquivos enviados (ignorado pelo git)
└── backups/                         # Backups .sql (ignorado pelo git)
```

### Como as camadas conversam

```
Requisição > routes > middlewares (auth, validate) > controllers > services > models > MariaDB
                                                         |
                                         resposta JSON padronizada (utils/http.js)
```

- **Model (M):** representa as tabelas e relacionamentos (`src/models`).
- **View (V):** a API responde em **JSON**; a interface visual fica no projeto `frontend/`.
- **Controller (C):** recebe a requisição, chama o service e monta a resposta (`src/controllers`).
- **Services:** concentram as regras de negócio (ex.: limite de autores) para manter os controllers enxutos.

---

## Banco de dados

### Tabelas

| Tabela | Finalidade |
| --- | --- |
| `usuarios` | Administradores e editores (senha com hash bcrypt) |
| `edicoes` | Edições da mostra (apenas uma fica **ativa**) |
| `areas` / `subareas` | Áreas e subáreas do conhecimento |
| `instituicoes` / `cursos` | Instituições de ensino e seus cursos |
| `autores` / `orientadores` | Estudantes e professores |
| `palavras_chave` | Palavras-chave |
| `trabalhos` | **Entidade central**: título, resumo, situação, destaque, vídeo… |
| `trabalho_autores` | N:N trabalhos × autores (com ordem) |
| `trabalho_orientadores` | N:N trabalhos × orientadores (responsável/colaborador) |
| `trabalho_palavras` | N:N trabalhos × palavras-chave |
| `arquivos` | Imagens (WebP + miniatura) e documentos PDF |
| `links` | Vídeos e links externos |
| `contatos` | Mensagens da página de contato (com consentimento LGPD) |

### Diagrama simplificado

```
edicoes ─┐      areas ── subareas
         │        │         │
         ▼        ▼         ▼
       ┌──────────────────────────┐        usuarios (criado_por / atualizado_por)
       │         trabalhos        │◄────────────────
       └──────────────────────────┘
         ▲   │    │     │     │
 cursos ─┘   │    │     │     └── arquivos / links (1:N)
   │         │    │     └──────── trabalho_palavras ── palavras_chave
instituicoes │    └────────────── trabalho_orientadores ── orientadores
             └─────────────────── trabalho_autores ── autores
```

### Seeders

Os seeders criam um ambiente completo para demonstração: 3 usuários, 3 edições (2024, 2025 e **2026 ativa**),
6 áreas com 21 subáreas, 4 instituições, 12 cursos, 40 autores, 12 orientadores, 81 palavras-chave,
**30 trabalhos** (26 publicados, 2 rascunhos e 2 arquivados), ~100 arquivos e 3 mensagens de contato.

As **imagens de capa (WebP)** e os **pôsteres em PDF** são gerados localmente pelo seeder de arquivos
(`seed-data/geradores.js`), sem depender de internet. Os dados são determinísticos, ou seja, cada
execução gera exatamente o mesmo conteúdo.

---

## Padrão REST da API

| Convenção | Aplicação |
| --- | --- |
| Versionamento | Todas as rotas começam com **`/api/v1`** |
| Recursos | Substantivos no plural (`/trabalhos`, `/areas`, `/sessoes`) e sub-recursos aninhados (`/trabalhos/:id/arquivos`) |
| `GET` | Leitura - **200** |
| `POST` | Criação - **201** + cabeçalho **`Location`** com a URL do novo recurso |
| `PUT` | Substituição completa - **200** |
| `PATCH` | Atualização parcial (ex.: situação/destaque do trabalho) - **200** |
| `DELETE` | Remoção - **204** (sem corpo) |
| Coleções | `{ "data": [...], "meta": { "total", "page", "limit", "totalPages" } }` |
| Item | `{ "data": { ... } }` |
| Erros | `{ "message": "...", "errors": [{ "field", "message" }] }` |
| Códigos de erro | 400 (requisição/arquivo inválido), 401 (sem token), 403 (sem permissão), 404, 409 (conflito/duplicado), 422 (validação/regra de negócio), 429 (muitas tentativas), 500 |

Paginação: `?page=1&limit=12`. Busca textual: `?q=termo`.

---

## Endpoints

### Sessão e perfil

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/sessoes` | Login - devolve `{ token, usuario }` |
| `GET` | `/perfil` | Usuário autenticado  |
| `PATCH` | `/perfil/senha` | Altera a própria senha  |

### Públicos (sem autenticação - somente trabalhos **publicados**)

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/sessoes/renovacao` | Renova o token de quem está usando o sistema (exige token) |
| `GET` | `/public/resumo` | Dados da página inicial: edição ativa, estatísticas, áreas, destaques e recentes |
| `GET` | `/public/trabalhos` | Listagem com filtros (veja abaixo) |
| `GET` | `/public/trabalhos/:slug` | Detalhes (também aceita o id); incrementa visualizações |
| `GET` | `/public/areas` | Áreas com subáreas e quantidade (`?edicao=id`) |
| `GET` | `/public/edicoes` | Edições com quantidade de trabalhos e `meta.atualId` |
| `GET` | `/public/filtros` | Opções de filtro (instituições, cursos e anos) |
| `GET` | `/public/autores` | Autores com trabalhos publicados e a quantidade de cada um |
| `GET` | `/public/instituicoes` | Instituições com trabalhos publicados e a quantidade de cada uma |
| `POST` | `/public/contatos` | Envia mensagem de contato |

**Filtros de `/public/trabalhos`:** `q` (busca geral), `titulo`, `autor`, `autores` (ids separados por vírgula, traz trabalhos de qualquer um), `orientador`, `instituicao` (nome ou id),
`palavra`, `curso` (nome ou id), `ano`, `area` (slug ou id), `subarea`, `edicao` (slug ou id), `destaque=true`,
`ordenar` (`recentes`, `antigos`, `titulo`, `populares`), `page`, `limit`.
A resposta inclui `meta.contagemPorArea` (quantidade por área considerando os demais filtros).

### Administrativos ( `Authorization: Bearer <token>`)

| Recurso | Rotas | Escrita | Leitura |
| --- | --- | --- | --- |
| Trabalhos | `GET/POST /admin/trabalhos`, `GET/PUT/PATCH/DELETE /admin/trabalhos/:id` | Admin e editor (DELETE só admin) | Admin e editor |
| Arquivos | `GET/POST /admin/trabalhos/:id/arquivos`, `PATCH/DELETE /admin/trabalhos/:id/arquivos/:arquivoId` | Admin e editor | Admin e editor |
| Áreas / Subáreas | `/admin/areas`, `/admin/subareas` | Admin | Admin e editor |
| Edições | `/admin/edicoes` | Admin | Admin e editor |
| Instituições / Cursos | `/admin/instituicoes`, `/admin/cursos` | Admin | Admin e editor |
| Autores / Orientadores / Palavras-chave | `/admin/autores`, `/admin/orientadores`, `/admin/palavras-chave` | Admin e editor | Admin e editor |
| Usuários | `/admin/usuarios` | Admin | Admin |
| Mensagens | `GET /admin/contatos`, `GET/PATCH/DELETE /admin/contatos/:id` | Admin | Admin |
| Estatísticas | `GET /admin/estatisticas` | - | Admin e editor |

Os recursos de catálogo seguem o padrão `GET /recurso`, `POST /recurso`, `GET|PUT|DELETE /recurso/:id`.

### Exemplos

```bash
# Login
curl -X POST http://localhost:3333/api/v1/sessoes \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@senac.br","senha":"Admin@123"}'

# Pesquisa pública: trabalhos de TI da edição 2026 que mencionam "IA"
curl "http://localhost:3333/api/v1/public/trabalhos?area=tecnologia-da-informacao&edicao=mostra-2026&q=IA"

# Publicar um trabalho (atualização parcial)
curl -X PATCH http://localhost:3333/api/v1/admin/trabalhos/14 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"situacao":"publicado"}'

# Enviar imagens e PDF
curl -X POST http://localhost:3333/api/v1/admin/trabalhos/14/arquivos \
  -H "Authorization: Bearer $TOKEN" \
  -F "arquivos=@foto.jpg" -F "arquivos=@poster.pdf" -F "legenda=Protótipo"
```

Corpo para criar/editar um trabalho (`POST` / `PUT /admin/trabalhos`):

```json
{
  "titulo": "Assistente virtual acadêmico",
  "resumo": "Chatbot que responde dúvidas frequentes dos estudantes...",
  "unidade_curricular": "Projeto Integrador IV",
  "ano": 2026,
  "situacao": "rascunho",
  "destaque": false,
  "video_url": "https://www.youtube.com/watch?v=...",
  "edicao_id": 3,
  "area_id": 1,
  "subarea_id": 2,
  "curso_id": 1,
  "autores": [4, 1],
  "orientadores": [{ "id": 2, "tipo": "responsavel" }, { "id": 5, "tipo": "colaborador" }],
  "palavras_chave": ["inteligência artificial", "chatbot"],
  "links": [{ "tipo": "repositorio", "titulo": "Código", "url": "https://github.com/..." }]
}
```

---

## Regras de negócio implementadas

| Regra | Onde |
| --- | --- |
| **RN01** Trabalho vinculado a um curso (a instituição é derivada do curso) | `services/trabalhoService.js` |
| **RN02** Título, resumo e pelo menos um autor | validator + service |
| **RN03** Área do conhecimento obrigatória | validator + service |
| **RN04** No máximo 5 autores | `validarRegrasDeNegocio` |
| **RN05** Autor pode participar de vários trabalhos | tabela `trabalho_autores` (N:N) |
| **RN06 / RN14** Exatamente 1 professor responsável e até 3 colaboradores | `validarRegrasDeNegocio` |
| **RN07 / RN08 / RN12** Somente publicados aparecem na vitrine e na pesquisa | `services/trabalhoQueryService.js` |
| **RN09** Exclusão de trabalhos somente por administradores | `routes/admin.routes.js` |
| **RN10** Identificador único (id + slug único) | migration + `uniqueSlug` |
| **RN11** Vários materiais: imagens, PDFs, vídeos e links | tabelas `arquivos` e `links` |
| **RN13** Contagem por área = publicados na área e edição | `contarPorArea` |

---

## Segurança

- **Autenticação JWT** e **controle de acesso por papel** (`admin`, `editor`) - RNF04.
- **Senhas com bcrypt** (custo 10); o hash nunca é retornado pela API - RNF05.
- **Validação** de todos os formulários com `express-validator` - RNF07.
- **Tratamento de erros centralizado** sem exposição de detalhes técnicos - RNF13.
- **Rate limit** no login (10 tentativas/15 min) e no formulário de contato.
- **Helmet** (cabeçalhos HTTP), **CORS** restrito às origens do `.env`.
- **Uploads** limitados por tipo, tamanho e assinatura real do arquivo (PDF/imagem).
- Consultas com parâmetros escapados pelo Sequelize (proteção contra SQL injection).
- **LGPD:** o formulário de contato exige consentimento explícito - RNF16.
- **HTTPS em produção (RNF06):** publique a API atrás de um proxy reverso (Nginx/Apache) com certificado TLS;
  o Express já está configurado com `trust proxy`.

---

## Testes automatizados

Os testes usam **Vitest** + **Supertest** e rodam contra um **banco separado** (`vitrine_digital_test`, definido no `.env.test`).
Antes da suíte, o `tests/globalSetup.js` recria esse banco com as migrations e os seeders.

```bash
npm test                          # executa tudo (≈ 170 testes)
npm run test:coverage             # com relatório de cobertura
SKIP_DB_SETUP=true npm test       # reaproveita o banco de testes já criado (mais rápido)
```

| Arquivo | O que valida |
| --- | --- |
| `unit/utils.spec.js` | slugify, paginação, AppError |
| `unit/trabalhoService.spec.js` | RN02, RN04 e RN14 |
| `unit/errorHandler.spec.js` | Respostas de erro sem detalhes técnicos |
| `integration/health.spec.js` | Helmet, CORS, 404, JSON inválido |
| `integration/auth.spec.js` | Login, token inválido/expirado, perfil, troca de senha, hash |
| `integration/authorization.spec.js` | CA07 (401 sem token) e permissões por papel (403) |
| `integration/public.*.spec.js` | Página inicial, filtros e pesquisa (CA02-CA05), detalhes (CA06), contato |
| `integration/trabalhos.admin.spec.js` | CRUD de trabalhos e regras (CA08-CA10) |
| `integration/catalogo.admin.spec.js` | Áreas, edições (CA11), instituições, cursos, autores, orientadores |
| `integration/usuarios.admin.spec.js` | Gestão de usuários e proteções do próprio admin |
| `integration/contatos.admin.spec.js` / `estatisticas.admin.spec.js` | Mensagens e indicadores do painel |
| `integration/upload.admin.spec.js` | Upload, conversão WebP, validações e remoção de arquivos |

---

## Backup e restauração

Atende ao **RNF14**. Configure `MYSQLDUMP_PATH` e `MYSQL_PATH` no `.env` (no XAMPP: `C:/xampp/mysql/bin/...`).

```bash
npm run db:backup                                   # cria backups/vitrine_digital-AAAAMMDD-HHMMSS.sql
npm run db:restore                                  # restaura o backup mais recente
npm run db:restore -- backups/arquivo-escolhido.sql # restaura um backup específico
```

São mantidos os `BACKUP_KEEP` backups mais recentes. Lembre-se de copiar também a pasta `uploads/`.
Para agendar backups diários no Windows, use o **Agendador de Tarefas** executando `npm run db:backup`
na pasta do backend (no Linux, use o `cron`).

---

## Solução de problemas

| Sintoma | Solução |
| --- | --- |
| `Não foi possível conectar ao banco de dados` | Inicie o MySQL no XAMPP e confira `DB_HOST`, `DB_PORT`, `DB_USER` e `DB_PASS` |
| `Unknown database 'vitrine_digital'` | Rode `npm run db:setup` |
| Porta 3333 em uso | Altere `PORT` no `.env` (e `VITE_API_URL` no frontend) |
| Frontend recebe erro de CORS | Adicione a URL do frontend em `CORS_ORIGIN` |
| Imagens não aparecem no frontend | Confira se `APP_URL` corresponde ao endereço da API |
| `mysqldump` não encontrado | Ajuste `MYSQLDUMP_PATH` / `MYSQL_PATH` no `.env` |
