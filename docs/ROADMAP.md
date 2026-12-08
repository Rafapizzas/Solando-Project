# Roadmap

Estado do projeto e ideias para o futuro. É um projeto pessoal feito para jogar com amigos, então o ritmo
segue o que a mesa pede.

## Concluído

- [x] **MVP**: ficha interativa, Oráculo (rolagens com Vantagem e Desvantagem), mesa e motor de regras.
- [x] **Contas e nuvem**: Supabase (Auth, Postgres com RLS, Storage) e assistente de IA (Gemini, só no servidor).
- [x] **Comunidade**: raças, classes e skills publicadas pelos jogadores (Grimório).
- [x] **Mesa ao vivo**: rolagens em tempo real, convites por código, painel do mestre.
- [x] **NPCs** do mestre, com anotações.
- [x] **Modo batalha**: iniciativa e combatentes sincronizados.
- [x] **Palco de cena**: imagem e entidades na cena, visíveis para toda a mesa.
- [x] **Música sincronizada** na mesa, com biblioteca.
- [x] **Importar ficha** a partir de texto, com a IA.
- [x] **Mural de feedback** com comentários e e-mail de notificação.
- [x] **Dicas em vez de travas**: o app orienta sobre as regras sem impedir o que o mestre decidir.
- [x] **Bônus de atributo vindos de talentos**, calculados pelo motor.
- [x] **Testes unitários** do motor de regras (Vitest) e CI com typecheck, lint, testes e build.
- [x] **Validação com Zod** em todas as rotas de API, com testes de esquemas e de rotas.
- [x] **Testes** de `balance`, `talents`, `skillBuilder` e classes; suíte validada por injeção de defeitos.
- [x] **Oráculo** passou a usar o cliente único de IA (usava um modelo aposentado).

## Em aberto

- [ ] **Progressão por nível** de algumas raças e classes. Hoje parte dessa progressão existe só como texto
      e precisa dos dados completos do sistema para virar cálculo.
- [ ] **Unificar o cliente de IA** de `skill-analyze` com `callGemini` (hoje tem cliente próprio, pois pede JSON).
- [ ] **Testes e2e com login**, hoje só há smoke tests sem autenticação.
- [ ] **Rate limit distribuído**: o atual é em memória, por instância, e só contém rajadas.
- [ ] **Interface em inglês**.

## Fora do escopo

- Ser um produto comercial. O Sistema Solando e o manual pertencem aos seus autores
  (veja a nota de direitos no [README](../README.md)).
