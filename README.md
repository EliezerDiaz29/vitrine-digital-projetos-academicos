# 🎓 Vitrine Digital de Projetos Acadêmicos — Senac Joinville

Plataforma web responsiva para **apresentar, organizar, pesquisar e divulgar** os projetos desenvolvidos por estudantes e professores da Faculdade Senac Joinville.

Visitantes navegam pela vitrine pública sem cadastro; administradores e editores gerenciam os conteúdos por uma área administrativa protegida.

## 📦 Estrutura do repositório

O projeto é dividido em **duas aplicações independentes**, cada uma com seu próprio `package.json`, `.env`, `.env.example`, `.gitignore` e README:

```
vitrine-digital-projetos-academicos/
├── backend/    → API REST (Node.js + Express + Sequelize + MariaDB) — arquitetura MVC
├── frontend/   → SPA (React + Vite + TypeScript + Tailwind + Framer Motion + Three.js)
└── README.md   → este arquivo
```

| Aplicação | Documentação |
| --- | --- |
| Backend (API) | [backend/README.md](backend/README.md) |
| Frontend (SPA) | [frontend/README.md](frontend/README.md) |

## 🚀 Início rápido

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

## ✨ Principais funcionalidades

- Página inicial com identificação do evento, estatísticas, áreas do conhecimento e destaques (com cena 3D leve).
- Vitrine com filtro por área e edição, pesquisa por título, autor, instituição, palavra-chave, curso e ano.
- Página de detalhes com autores, orientadores, resumo, palavras-chave, galeria de imagens, vídeo, PDF e links.
- Favoritos, compartilhamento e QR Code de cada trabalho.
- Modo claro/escuro com animações suaves.
- Área administrativa com JWT e perfis (administrador/editor): dashboard, CRUD de trabalhos, áreas, subáreas, edições, instituições, cursos, autores, orientadores, palavras-chave, usuários e mensagens de contato; upload de imagens (otimizadas em WebP) e PDFs.
- Testes automatizados no backend (Vitest + Supertest) e no frontend (Vitest + Testing Library + MSW e Playwright E2E).
