# Solando

[![CI](https://github.com/Rafapizzas/Solando-Project/actions/workflows/ci.yml/badge.svg)](https://github.com/Rafapizzas/Solando-Project/actions/workflows/ci.yml)
![Next.js 14](https://img.shields.io/badge/Next.js-14-black)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)

**[Demo ao vivo](https://solando-project.vercel.app)** · [English README](./README.en.md) · [Decisões de projeto](./docs/DECISIONS.md)

Aplicativo web para jogar RPG de mesa no **Sistema Solando 4.0**: criação de fichas com
balanceamento automático, mesa com rolagem de dados ao vivo, painel do mestre, batalha por turnos,
trilha sonora sincronizada e um assistente de IA que responde dúvidas de regras.

Nasceu como projeto pessoal, para uma mesa de amigos, e cresceu com o feedback dos jogadores.

![Página inicial do Solando](./docs/img/home.jpg)

| Ficha: identidade, raça e classe | Ficha: atributos e status derivados |
| --- | --- |
| ![Aba Identidade da ficha](./docs/img/ficha-identidade.jpg) | ![Aba Atributos da ficha](./docs/img/ficha-atributos.jpg) |

> A demo abre em **modo local**: crie e edite fichas sem conta (ficam salvas no seu navegador). Mesa
> compartilhada, comunidade, mural e IA pedem login.

## Funcionalidades

| Área | O que faz |
| --- | --- |
| **Ficha** | 20 pontos de atributo, ranks F a S, Vida/Sanidade/Entropia calculadas, skills, talentos, competências, condições e inventário por Rank de Força. Importa fichas de texto (`.txt`, `.md`, `.docx`) com IA. |
| **Oráculo da Entropia** | Análise de equilíbrio da ficha por regras determinísticas (sem IA): score, avisos e sugestões. Dicas em vez de travas: o jogador decide. |
| **Mesa ao vivo** | Salas de campanha com convite por link/e-mail, rolagem d100 com vantagem/desvantagem, histórico compartilhado, críticos com som e animação. |
| **Mestre** | Painel das fichas da mesa, NPCs com ficha opcional, palco de cena (cenário e backlog), **modo batalha** (iniciativa, turnos, HP e condições ao vivo) e player de música sincronizado (YouTube). |
| **Arquimago** | Chat de IA que responde dúvidas de regras com base no manual, com proteção contra prompt injection e fallback sem chave. |
| **Suite de IA** | Criar personagem, nomes e lore, explicar a ficha, analisar o custo de uma skill. |
| **Forja** | Criação de skills, raças e classes próprias, com cálculo de custo. |
| **Comunidade** | Vitrine pública de raças, classes e skills (Grimório) criadas pelos jogadores. |
| **Amigos** | Lista de amigos com presença (online, em sessão, mestrando). |
| **Mural de feedback** | Sugestões e bugs com comentários, status e notificação por e-mail. |
| **Extras** | Exportação da ficha como card (PNG), compartilhamento de ficha, guia para iniciantes. |

Detalhes e localização no código em [`docs/FEATURES.md`](./docs/FEATURES.md).

## Stack

- **Next.js 14** (App Router) e **TypeScript** em modo `strict`
- **Tailwind CSS** e **Framer Motion**
- **Supabase**: autenticação (Google e senha), Postgres com RLS, Realtime e Storage
- **Google Gemini**: IA, sempre no servidor, com rate limit e fallback
- **Zod**: validação de toda entrada das rotas de API
- **Resend**: e-mails de convite, feedback e notificações (opcional)
- **Vitest** (mais de 120 testes: motor de regras, esquemas e rotas de API) e **Playwright** (testes de fumaça)

## Rodando localmente

Requisitos: Node 20 ou superior.

```bash
git clone https://github.com/Rafapizzas/Solando-Project.git
cd Solando-Project
npm install
npm run dev
```

Abra <http://localhost:3000>. Sem nenhuma variável de ambiente o app funciona em **modo local**: as
fichas ficam salvas no navegador, e o que depende de servidor (contas, mesa compartilhada com outros
jogadores, comunidade, mural e IA) fica indisponível.

Para ligar tudo, copie `.env.example` para `.env.local` e preencha (veja [`docs/DEPLOY.md`](./docs/DEPLOY.md)):

| Variável | Para quê | Onde roda |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Contas, mesas, comunidade | navegador e servidor |
| `SUPABASE_SERVICE_ROLE_KEY` | Escritas administrativas (mural, convites) | **só servidor** |
| `GEMINI_API_KEY` | Funcionalidades de IA | **só servidor** |
| `RESEND_API_KEY`, `FEEDBACK_EMAIL_TO`, `FEEDBACK_EMAIL_FROM` | E-mails | **só servidor** |
| `NEXT_PUBLIC_ADMIN_EMAIL`, `ADMIN_EMAIL` | Quem administra o mural | navegador e servidor |

## Scripts

| Comando | Faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e execução de produção |
| `npm run typecheck` | Verificação de tipos |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários e de API (Vitest) |
| `npm run test:e2e` | Testes de fumaça no navegador (Playwright; rode `npm run test:install` uma vez) |

## Como o código é organizado

```text
src/
  app/            rotas (App Router) e rotas de API em app/api
  components/     componentes de interface (abas da ficha em components/tabs)
  lib/solando/    motor de regras: puro, sem rede e sem React
  lib/api/        validação (Zod) das rotas de API: esquemas e parseJson
  lib/ai/         Gemini, prompts, anti-injeção e rate limit (servidor)
  lib/supabase/   clientes do Supabase (navegador e servidor)
tests/unit/       testes do motor de regras
tests/api/        testes dos esquemas e das rotas de API (Gemini simulado, sem rede)
e2e/              testes de navegador
docs/             arquitetura, decisões, funcionalidades, deploy, roadmap e schema do banco
```

A regra principal: **toda a matemática do sistema vive em `src/lib/solando/`** e é testada, sem
depender de tela ou de banco. Veja [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) e o porquê das
escolhas em [`docs/DECISIONS.md`](./docs/DECISIONS.md).

## Limitações conhecidas

- Interface somente em português.
- O rate limit das rotas de IA é em memória, por instância: contém rajadas, não é uma cota exata.
- A progressão por nível de algumas raças e classes ainda está só em texto, não no cálculo
  (veja [`docs/ROADMAP.md`](./docs/ROADMAP.md)).
- Os testes de navegador cobrem só as rotas públicas; as telas com login não têm teste automatizado.

## Contribuindo

Veja [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Sobre as regras

Projeto de fã, não oficial e sem fins lucrativos. O **Sistema Solando** e o texto de seu manual
pertencem aos seus autores; este repositório só implementa uma ferramenta de apoio para jogá-lo.
