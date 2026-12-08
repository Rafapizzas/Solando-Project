# Decisões de projeto

O que foi escolhido, por que, e o que isso custa. Cada item tem o trecho do código onde a decisão aparece.

## 1. Toda a regra do jogo num motor puro

**Decisão:** a matemática do Sistema Solando (pontos de atributo, Vida/Sanidade/Entropia, custo de skill,
orçamento de talentos, rolagens) vive em `src/lib/solando/`, sem React, sem rede e sem acesso a banco.

**Por quê:** as regras são o que mais muda e o que mais precisa estar certo. Funções puras se testam em
milissegundos, e a mesma regra serve à ficha, ao Oráculo e ao assistente de IA.

**Custo:** a interface precisa chamar o motor em vez de calcular "ali mesmo", e algumas regras em texto (a
progressão por nível de certas raças e classes) ainda não viraram cálculo. Está no [roadmap](./ROADMAP.md).

## 2. Dicas em vez de travas

**Decisão:** o Oráculo da Entropia (`balance.ts`) aponta excessos e sugere ajustes, mas nunca bloqueia a ficha.

**Por quê:** num RPG de mesa quem decide é o mestre. Um app que impede o que o mestre autorizou é pior que um
app sem validação. Por isso o Oráculo também é **determinístico** (regras, sem IA): o mesmo personagem recebe
sempre o mesmo diagnóstico, e dá para testar.

## 3. IA só no servidor, com fallback

**Decisão:** `GEMINI_API_KEY` nunca chega ao navegador. Toda chamada passa por uma rota de API
(`src/app/api/*`) e por um cliente de servidor (`src/lib/ai/gemini.ts`, que nunca lança erro). Se a
chave falta ou o modelo falha, a rota responde `{ fallback: true }` e a tela segue funcionando.

**Por quê:** chave no cliente é chave vazada, e a IA é a parte menos confiável do sistema: ela não pode ser
requisito para criar uma ficha.

**Lição:** havia uma segunda rota (`oraculo`) com um cliente próprio e um modelo já aposentado
(`gemini-1.5-flash`), que provavelmente caía sempre no fallback sem ninguém notar. Depois de unificar no
`callGemini`, o modelo passou a viver em um lugar só. Ainda resta uma exceção: `skill-analyze` mantém um
cliente próprio porque pede resposta em JSON e tenta de novo em 429/500/503; unificá-lo está no
[roadmap](./ROADMAP.md).

## 4. Prompt injection: contexto do manual + instrução defensiva

**Decisão:** as ferramentas de IA recebem o trecho relevante do manual como contexto (`knowledge.ts`) e uma
instrução anti-injeção (`ANTI_INJECTION`, em `src/lib/ai/prompts.ts`) antes do texto do usuário. Os prompts
são montados por uma função pura (`buildIaPrompt`), então cabem em teste: o suíte confere que **toda**
ferramenta carrega a instrução defensiva.

**Limite honesto:** isso reduz o risco, não o elimina. A IA só devolve texto ao jogador; ela não executa
ações nem tem acesso ao banco.

## 5. Validar toda entrada com Zod, na fronteira

**Decisão:** nenhuma rota lê `request.json()` direto. Cada rota passa o corpo por um esquema Zod
(`src/lib/api/schemas.ts`) através de `parseJson` (`src/lib/api/validate.ts`), que devolve 400 com a primeira
mensagem de erro em português.

Detalhes que importam:

- Os esquemas ficam fora do `route.ts` porque o Next só permite exportar handlers HTTP nesse arquivo.
- Texto é aparado e limitado em tamanho; o histórico do chat (`consultor`) é reduzido às 6 últimas mensagens
  válidas, em vez de rejeitar a conversa inteira por uma mensagem ruim.
- O `origin` do convite de mesa só aceita `http(s)`, para que o e-mail não possa carregar um link
  `javascript:`.
- Zod ficou na linha 3.x: API estável e conhecida. Migrar para a 4.x é uma decisão futura, isolada nesses
  dois arquivos.

## 6. Funciona sem conta (modo local)

**Decisão:** sem variáveis do Supabase, o app grava as fichas no `localStorage` e desliga só o que depende de
servidor. Com conta, as mesmas fichas passam para o Postgres.

**Por quê:** reduz a barreira para experimentar (quem abre a demo cria uma ficha em segundos) e permite
rodar o projeto com `npm install && npm run dev`, sem configurar nada.

## 7. Segurança de dados no banco, não só no código

**Decisão:** o Supabase usa Row Level Security em todas as tabelas, com o esquema versionado e idempotente
em [`supabase-schema.sql`](./supabase-schema.sql). A chave `service_role` só existe no servidor e é usada
apenas onde RLS não basta (mural de feedback, convites). A rota de status do feedback confere que quem chama
é o administrador (e há teste para o 403).

## 8. Rate limit simples e declarado

**Decisão:** janela deslizante em memória, por IP e por rota (`src/lib/ai/rateLimit.ts`).

**Limite honesto:** em ambiente serverless cada instância tem a própria memória, então isso contém rajadas,
não impõe cota exata. Para uma mesa de amigos basta; um produto aberto precisaria de Redis ou similar
(item do roadmap).

## 9. Como os testes foram escolhidos

- **Motor de regras** (`tests/unit`): casos de borda e regras do manual (arredondamentos, tetos, mínimos).
- **Esquemas e rotas** (`tests/api`): chamam os handlers `POST` diretamente com `Request` reais; o Gemini é
  simulado trocando `fetch`, então o CI não depende de rede nem de chave.
- **Os testes foram testados.** Depois de escrevê-los, 14 defeitos foram injetados de propósito no código
  (um de cada vez: arredondamento trocado, `.uuid()` removido, checagem de admin desligada, `>=` virando `>`
  no rate limit, etc.) e a suíte rodou a cada um. Cinco escaparam nas primeiras rodadas (a checagem de
  administrador, o bônus de pontos de classe, a validação do id de feedback, o corpo em formato de lista e
  a cláusula de talento com atributo desconhecido); cada um ganhou um teste e agora todos são pegos. Um
  teste que nunca falha não prova nada.

## 10. O que ficou de fora de propósito

- **Testes e2e com login:** exigem um projeto Supabase de teste; hoje só há smoke tests públicos.
- **Interface em inglês:** o público é uma mesa brasileira; o código e a documentação principal têm versão
  em inglês, a interface não.
- **Transformar em produto:** o Sistema Solando pertence aos seus autores; o projeto é uma ferramenta de
  apoio, sem fins lucrativos.
