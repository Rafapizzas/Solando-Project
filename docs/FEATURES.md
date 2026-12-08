# Funcionalidades

O que cada recurso faz e onde ele vive no código.

## Fichas e regras

- **Criador de ficha** (`/ficha/nova`, `src/app/ficha`): 20 pontos de atributo (+4 por nível), ranks F a S,
  Vida (Constituição × 10), Sanidade (Aspecto × 10), Entropia, inventário por Rank de Força, skills, talentos,
  competências e condições. As abas ficam em `src/components/tabs/`.
- **Sem travas, com dicas:** gastar acima do sugerido não bloqueia; o painel avisa e explica por que o
  esperado mudou (raça, classe, talento).
- **Importar ficha** (`/ficha/importar`, `/api/import-character`): lê texto colado ou arquivo
  `.txt`/`.md`/`.docx` e monta a ficha. A IA só extrai o que está escrito; o que faltar volta vazio.
- **Motor de regras** (`src/lib/solando/`): `rules.ts` (atributos, ranks, inventário), `character.ts`
  (modelo e valores derivados), `dice.ts` (d100 com vantagem/desvantagem, Sorte, expressões como `2d20+5`),
  `balance.ts` (Oráculo), `talents.ts`, `races.ts`, `classes.ts`, `competences.ts`, `conditions.ts`,
  `skillBuilder.ts` (custo de skills), `importCharacter.ts`.
- **Oráculo da Entropia** (`balance.ts`, `BalanceAdvisor.tsx`): análise determinística e gratuita, com
  score de equilíbrio e sugestão de distribuição.
- **Custo de skill misto** (`SkillCostPlanner.tsx`): o custo pode ser pago combinando Entropia, Vida,
  Sanidade e debuffs auto-impostos.
- **Compêndio e manual** (`/manual`, `Compendium.tsx`, `ManualDrawer.tsx`): consulta das regras dentro do app.

## Mesa e mestre

- **Mesa** (`/mesa`, `/mesa/[id]`): salas de campanha, convite por link ou e-mail (`MesaInvite.tsx`,
  `/api/mesa/invite`), rolagem ao vivo, histórico e rolagem rápida por atributo. Usa Supabase Realtime.
- **Efeitos de crítico** (`src/lib/rollFx.tsx`): som sintetizado (Web Audio) e animação para crítico e falha
  crítica. Respeita `prefers-reduced-motion` e tem mute salvo em `localStorage`.
- **Minhas Mesas** (`/mestre`): painel do mestre com a visão consolidada das fichas dos jogadores.
- **NPCs** (`/npcs`, `NpcManager.tsx`, `TableNpcs.tsx`): galeria do mestre com ficha opcional. Os jogadores
  veem só nome e imagem dos NPCs presentes; história, objetivo e status ficam privados.
- **Palco de cena** (`SceneStage.tsx`): cenário mutável da mesa, com backlog das cenas já exibidas.
- **Modo batalha** (`BattleMode.tsx`): iniciativa, turnos, HP e condições ao vivo, visual próprio para
  batalhas e chefes.
- **Música sincronizada** (`MusicPlayer.tsx`): player do YouTube em sincronia para toda a mesa, com
  biblioteca de trilhas reutilizável.

## Suite de IA (Gemini)

Todas as rotas ficam em `src/app/api/`, usam `src/lib/ai/gemini.ts` e têm rate limit e fallback.

| Recurso | Rota | Componente |
| --- | --- | --- |
| Arquimago (dúvidas de regras) | `/api/consultor` | `RulesConsultant.tsx` em `/arquimago` |
| Conselho do Oráculo | `/api/oraculo` | `BalanceAdvisor.tsx` |
| Criar personagem, contramestre, nomes e lore, explicar ficha | `/api/ia` | `AICharacterForge.tsx`, `MesaAssistant.tsx`, `NameLoreForge.tsx`, `ExplainSheet.tsx` |
| Analisar custo de skill | `/api/skill-analyze` | `tabs/SkillsTab.tsx` |
| Importar ficha de texto | `/api/import-character` | `/ficha/importar` |

O contexto do manual vem de `src/lib/solando/knowledge.ts` (`buildManualContext` memoizado e contexto
focado na pergunta, para respostas mais rápidas e baratas).

## Forja e comunidade

- **Forja** (`/criar`): criação de skills, raças e classes próprias, com planejador de custo
  (`skillBuilder.ts`, `SkillCostPlanner.tsx`) e publicação opcional.
- `/comunidade`: vitrine pública de raças e classes (`is_public` no Supabase) com botão "Adotar".
- **Grimório de skills** (`sharedSkills.ts`): skills publicadas pelos jogadores, com busca e importação
  para a ficha.
- Origem dos dados customizados: `customContent.ts` (raças e classes) e `sharedSkills.ts` (skills).

## Contas e amigos

- **Conta** (`src/lib/auth.tsx`, `/entrar`, `/conta`): login com Google ou e-mail e senha (Supabase Auth).
- **Amigos e presença** (`/amigos`, `src/lib/presence.tsx`): lista de amigos com status online, em sessão
  ou mestrando.
- **Compartilhar ficha** (`ShareCharacter.tsx`): o dono torna a ficha pública ou dá acesso a amigos por
  código, com permissão de ver, usar ou editar.

## Mural de feedback

- `/feedback` e `FeedbackWidget.tsx` (botão flutuante): envio com estrelas e categorias, comentários,
  status editável pelos administradores e e-mail de notificação (Resend).
- A leitura pública usa a view `feedback_public`, que não expõe e-mails.

## Visual e extras

- Splash de abertura, transições de página (`app/template.tsx`) e loader global (`app/loading.tsx`).
- Utilitários de estilo "mangá" em `globals.css`: `.halftone`, `.ink-panel`, `.manga-title`, `.font-ink`.
- **Card da ficha** (`AnimeCardExport.tsx`): exporta a ficha como imagem PNG via `html-to-image`.
- **Guia** (`/guia`): passo a passo para quem nunca usou o app.
- Easter eggs e assinatura do desenvolvedor (`DevSignature.tsx`, `KonamiEasterEgg.tsx`).
