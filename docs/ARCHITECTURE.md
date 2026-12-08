# Arquitetura

Visão geral de como o Solando é construído, para quem quer entender ou evoluir o código.

## Camadas

```
┌────────────────────────────────────────────┐
│  UI (App Router)  src/app/**/page.tsx       │  Server + Client Components
├────────────────────────────────────────────┤
│  Componentes      src/components/**          │  UI reutilizável ("use client")
├────────────────────────────────────────────┤
│  Contextos        src/lib/*.tsx              │  auth, presence, rollFx (React Context)
├────────────────────────────────────────────┤
│  Domínio/Regras   src/lib/solando/**         │  motor puro do sistema Solando 4.0
├────────────────────────────────────────────┤
│  IA (servidor)    src/lib/ai/**              │  Gemini + rate-limit (server-only)
├────────────────────────────────────────────┤
│  Rotas de API     src/app/api/**/route.ts    │  IA e integrações (server)
├────────────────────────────────────────────┤
│  Persistência     Supabase + localStorage    │  contas/dados + estado do cliente
└────────────────────────────────────────────┘
```

## Estrutura de pastas

| Caminho | Responsabilidade |
| --- | --- |
| `src/app/` | Rotas (App Router). Cada pasta com `page.tsx` é uma tela. `layout.tsx` monta os providers; `template.tsx` faz a transição de página; `loading.tsx` é o loader global. |
| `src/app/api/` | Rotas de servidor. `ia/`, `consultor/`, `oraculo/` chamam a IA e sempre têm fallback. |
| `src/components/` | Componentes de UI. `tabs/` são as abas do criador de ficha. |
| `src/lib/` | Contextos e utilidades: `auth.tsx`, `presence.tsx`, `rollFx.tsx`, `storage.ts` (repositórios de dados, Supabase ou `localStorage`), `email.ts` (Resend, servidor). |
| `src/lib/supabase/` | `client.ts` (navegador, chave anônima) e `admin.ts` (servidor, `service_role`). |
| `src/lib/ai/` | `gemini.ts` (helper do modelo) e `rateLimit.ts` (limite por IP). |
| `src/lib/solando/` | Motor do sistema: `rules.ts`, `character.ts`, `dice.ts`, `balance.ts`, `races.ts`, `classes.ts`, `knowledge.ts`, `customContent.ts`, `skillBuilder.ts`. |
| `docs/` | Documentação. |
| `tests/unit/` | Testes unitários do motor de regras (Vitest). |
| `e2e/` | Testes Playwright. |

## Princípios

1. **Chave de IA só no servidor.** `GEMINI_API_KEY` nunca vai ao cliente. As rotas de API
   retornam `{ fallback: true }` quando a chave falta ou o modelo erra — a UI degrada sem quebrar.
2. **Motor de regras puro.** Tudo em `src/lib/solando/` é determinístico e testável, sem
   dependência de rede. O contexto do manual é memoizado (`buildManualContext`).
3. **Grounding + anti-injeção.** As rotas de IA injetam o manual como contexto e uma instrução
   anti-prompt-injection antes do conteúdo do usuário.
4. **Estado do cliente resiliente.** As preferências (mute de efeitos) usam `localStorage`; fichas
   funcionam sem login (`localStorage`) e passam a usar o Supabase quando há conta.
5. **Rate-limit best-effort.** `rateLimit.ts` usa janela deslizante em memória por IP para
   conter rajadas nas rotas de IA.

## Providers (ordem em `layout.tsx`)

```
AuthProvider → PresenceProvider → RollFxProvider
  └ AuroraBackground, OpeningSplash, NavBar, <main>, DevSignature
```

## Banco de dados

Esquema completo com RLS em [`docs/supabase-schema.sql`](./supabase-schema.sql), idempotente. Grupos de tabelas:

| Grupo | Tabelas |
| --- | --- |
| Contas e social | `profiles`, `friendships`, `user_presence` |
| Fichas | `characters`, `character_grants` (compartilhamento) |
| Conteúdo da comunidade | `custom_races`, `custom_classes` (únicos por `owner_id` + `slug`, com `is_public`), `shared_skills` |
| Mesa | `campaigns`, `table_members`, `table_invites`, `table_characters`, `roll_logs` |
| Mestre | `npcs`, `npc_notes`, `table_npcs`, `table_scene`, `scene_entities`, `table_combat`, `combat_combatants` |
| Música | `music_library`, `music_tracks`, `table_music` |
| Feedback | `feedback`, `feedback_comments` e a view `feedback_public` |

O bucket de Storage `avatars` guarda as fotos dos personagens. As mesas usam Supabase Realtime para
rolagens, batalha, cena e música ao vivo.
