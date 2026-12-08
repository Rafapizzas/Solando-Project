# Como contribuir

Guia curto para evoluir o Solando sem quebrar a mesa.

## Fluxo de trabalho

- `main` é produção: cada push na `main` publica automaticamente (Vercel).
- `dev` é o ambiente de testes: cada push gera uma URL de preview.
- Trabalhe em uma branch (ou na `dev`), abra um Pull Request e só faça merge com o CI verde.

```bash
git checkout -b feat/nome-curto
# ...edições...
git commit -m "feat(mesa): descrição curta"
git push -u origin feat/nome-curto
```

Mensagens de commit seguem o padrão `tipo(área): descrição` (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`).

## Antes de abrir o PR

O CI roda exatamente estes comandos; rode-os localmente primeiro:

```bash
npm run typecheck   # tipos (tsc --noEmit)
npm run lint        # ESLint (next lint)
npm test            # testes unitários e de API (Vitest)
npm run build       # build de produção
```

Testes de navegador (opcional, exigem baixar os navegadores uma vez):

```bash
npm run test:install
npm run test:e2e
```

## Convenções

- **TypeScript strict.** Evite `any`; tipe as fronteiras (rotas de API, storage).
- **Motor puro.** A lógica de regras vive em `src/lib/solando/`, sem rede e sem React. Toda regra
  nova ou alterada ganha um teste em `tests/unit/`.
- **Segredos só no servidor.** Chaves (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
  `RESEND_API_KEY`) nunca usam o prefixo `NEXT_PUBLIC_`. Rotas de IA sempre têm fallback e rate limit.
- **Entrada validada.** Rota nova lê o corpo com `parseJson(request, esquema)`; o esquema vai em
  `src/lib/api/schemas.ts` (o `route.ts` só pode exportar handlers HTTP) e ganha teste em `tests/api/`.
- **Componentes de cliente** levam `"use client"`; leitura de `localStorage` só dentro de `useEffect`.
- **Estilo.** Reaproveite as classes de `globals.css` (`.card`, `.ink-panel`, `.manga-title`,
  `.btn-primary`, `.btn-ghost`, `.chip`, `.input`).
- **Acessibilidade.** Respeite `prefers-reduced-motion` em animações e sons.

## Banco de dados

Mudanças de schema vão em [`docs/supabase-schema.sql`](./docs/supabase-schema.sql), sempre com RLS e de
forma idempotente (pode ser rodado de novo sem erro). Rode a migração no projeto Supabase antes de usar
um recurso que dependa dela.

## Estrutura

Veja [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) (camadas e pastas) e
[`docs/FEATURES.md`](./docs/FEATURES.md) (onde cada recurso vive).
