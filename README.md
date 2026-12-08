# Vitrine Digital de Projetos Acadêmicos - Senac Joinville

Plataforma web responsiva para **apresentar, organizar, pesquisar e divulgar** os projetos desenvolvidos por estudantes e professores da Faculdade Senac Joinville.

Visitantes navegam pela vitrine pública sem cadastro; administradores e editores gerenciam os conteúdos por uma área administrativa protegida.

## Alunos

Pablo Ricardo Paul, Eliezer José Velasquez Díaz.

## Estrutura do repositório

O projeto é dividido em **duas aplicações independentes**, cada uma com seu próprio `package.json`, `.env`, `.env.example`, `.gitignore` e README:

```
vitrine-digital-projetos-academicos/
├── backend/    # API REST (Node.js + Express + Sequelize + MariaDB) - arquitetura MVC
├── frontend/   # SPA (React + Vite + TypeScript + Tailwind + Framer Motion + Three.js)
└── README.md   # este arquivo
```

| Aplicação | Documentação |
| --- | --- |
| Backend (API) | [backend/README.md](backend/README.md) |
| Frontend (SPA) | [frontend/README.md](frontend/README.md) |

## Início rápido

> Pré-requisitos: **Node.js 20+** e **MariaDB/MySQL** (o MariaDB do XAMPP funciona sem configuração extra).

```bash
# 1) Backend
cd backend
npm install
cp .env.example .env          # ajuste as credenciais do banco se necessário
npm run db:setup              # cria o banco, roda migrations e seeders
npm run dev                   # API em http://localhost:3333

# 2) Frontend (em outro terminal)
cd frontend
npm install
cp .env.example .env
npm run dev                   # SPA em http://localhost:5173
```

Credenciais de demonstração (criadas pelos seeders):

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@senac.br` | `Admin@123` |
| Editor | `editor@senac.br` | `Editor@123` |

## Principais funcionalidades

- Página inicial com identificação do evento, estatísticas, áreas do conhecimento e destaques (com cena 3D leve).
- Vitrine com filtro por área e edição, pesquisa por título, autor, instituição, palavra-chave, curso e ano.
- Página de detalhes com autores, orientadores, resumo, palavras-chave, galeria de imagens, vídeo, PDF e links.
- Favoritos, compartilhamento e QR Code de cada trabalho.
- Modo claro/escuro com animações suaves.
- Área administrativa com JWT e perfis (administrador/editor): dashboard, CRUD de trabalhos, áreas, subáreas, edições, instituições, cursos, autores, orientadores, palavras-chave, usuários e mensagens de contato; upload de imagens (otimizadas em WebP) e PDFs.
- Testes automatizados no backend (Vitest + Supertest) e no frontend (Vitest + Testing Library + MSW e Playwright E2E).

## Testes

```bash
# Backend - ≈ 170 testes de integração e unitários (usa o banco vitrine_digital_test)
cd backend && npm test

# Frontend - ≈ 100 testes de componentes, hooks e páginas (API simulada com MSW)
cd frontend && npm test

# Frontend - testes ponta a ponta (sobe backend e frontend de teste automaticamente)
cd frontend && npx playwright install chromium && npm run test:e2e
```

## Padrões adotados

- **Arquitetura MVC** no backend (models, controllers, routes + services para regras de negócio).
- **API RESTful** versionada em `/api/v1`, com verbos e códigos HTTP adequados e respostas padronizadas.
- **Componentes reutilizáveis** no frontend (biblioteca `components/ui`, `CrudPage` genérica, hooks).
- **Migrations e seeders** cobrindo todas as tabelas, com dados de demonstração.
- **Commits** no padrão `tipo(escopo):mensagem-em-ingles` (ex.: `feat(admin):add-projects-crud-with-business-rules`).

## Requisitos atendidos

Todos os requisitos funcionais **RF01-RF47**, as regras de negócio **RN01-RN14** e os critérios de aceitação
**CA01-CA12** do enunciado estão implementados e cobertos por testes. Detalhes de cada um estão nos READMEs
do [backend](backend/README.md#regras-de-negócio-implementadas) e do [frontend](frontend/README.md#páginas-e-rotas).
